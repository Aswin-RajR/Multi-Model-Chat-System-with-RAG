from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from bytez import Bytez
import uvicorn
import re
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_ollama import ChatOllama
from langchain_classic.chains import create_retrieval_chain
from langchain_classic.chains.combine_documents import create_stuff_documents_chain
from langchain_core.prompts import ChatPromptTemplate


app = FastAPI()

# Add CORS middleware to allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server default port
        "http://127.0.0.1:5173",
        "http://localhost:3000",  # React dev server default port
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    model: str
    message: str
    conversation_history: list = []  # Optional: for maintaining conversation context
    api_key: str 


class MedicalRequest(BaseModel):
    model: str
    message: str
    conversation_history: list = []  # Optional: for maintaining conversation context

class MedicalResponse(BaseModel):
    response: str
    reasoning: Optional[str] = None
    error: Optional[str] = None

# Response model
class ChatResponse(BaseModel):
    response: str
    reasoning: Optional[str] = None
    error: Optional[str] = None

@app.get("/")
async def root():
    return {"message": "Chat API is running", "status": "ok"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        # Validate API key
        if not request.api_key or not request.api_key.strip():
            return ChatResponse(response="", error="API key is required. Please enter your Bytez API key in settings.")
        
        # Initialize Bytez SDK with user's API key
        current_sdk = Bytez(request.api_key)
        
        # Get the model from SDK
        model = current_sdk.model(request.model)
        
        # Prepare messages for the model
        # Include conversation history if provided
        messages = request.conversation_history.copy() if request.conversation_history else []

        messages.append({
            "role": "user",
            "content": request.message
        })
        
        # Send input to model
        result = model.run(messages)
        
        # Check if result is valid
        if not result or len(result) == 0:
            return ChatResponse(response="", error="No response from model. Please check your API key and try again.")
        
        # Check if result has the expected structure
        if not isinstance(result[0], dict) or 'content' not in result[0]:
            return ChatResponse(response="", error="Invalid response format from model.")
        
        full_content = result[0]['content']
        
        # Parse reasoning content from response
        # Look for <think>...</think> or similar patterns
        reasoning = None
        final_response = full_content
        
        # Pattern 1: <think>...</think>
        reasoning_pattern1 = r'<think>(.*?)</think>'
        match1 = re.search(reasoning_pattern1, full_content, re.DOTALL | re.IGNORECASE)
        
        # Pattern 2: <reasoning>...</reasoning>
        if not match1:
            reasoning_pattern2 = r'<reasoning>(.*?)</reasoning>'
            match1 = re.search(reasoning_pattern2, full_content, re.DOTALL | re.IGNORECASE)
        
        # Pattern 3: <think>...</think>
        if not match1:
            reasoning_pattern3 = r'<think>(.*?)</think>'
            match1 = re.search(reasoning_pattern3, full_content, re.DOTALL | re.IGNORECASE)
        
        # Pattern 4: ```reasoning\n...\n```
        if not match1:
            reasoning_pattern4 = r'```reasoning\s*\n(.*?)\n```'
            match1 = re.search(reasoning_pattern4, full_content, re.DOTALL | re.IGNORECASE)
        
        if match1:
            reasoning = match1.group(1).strip()
            # Remove reasoning from final response (try all patterns)
            final_response = re.sub(reasoning_pattern1, '', full_content, flags=re.DOTALL | re.IGNORECASE)
            final_response = re.sub(r'<reasoning>(.*?)</reasoning>', '', final_response, flags=re.DOTALL | re.IGNORECASE)
            final_response = re.sub(r'<think>(.*?)</think>', '', final_response, flags=re.DOTALL | re.IGNORECASE)
            final_response = re.sub(r'```reasoning\s*\n.*?\n```', '', final_response, flags=re.DOTALL | re.IGNORECASE)
            final_response = final_response.strip()
        
        return ChatResponse(response=final_response, reasoning=reasoning, error=None)
    
    except Exception as e:
        return ChatResponse(response="", error=str(e))
def download_embeddings():
    model_name = "sentence-transformers/all-MiniLM-L6-v2"
    embeddings = HuggingFaceEmbeddings(model_name=model_name)
    return embeddings

@app.post("/medical", response_model=MedicalResponse)
async def medical(request: MedicalRequest):
    try:
        # Map model_name from request to Ollama model
        # The frontend sends model IDs like 'llama2', 'llama3', etc.
        model_name_lower = request.model.lower().strip()
        
        # Map model names to Ollama models
        ollama_model = "llama2"  # default fallback
        
        if model_name_lower == "llama2" or model_name_lower == "llama 2":
            ollama_model = "llama2"
        elif model_name_lower == "llama3" or model_name_lower == "llama 3":
            ollama_model = "llama3"
        elif "llama3" in model_name_lower:
            ollama_model = "llama3"
        elif "llama2" in model_name_lower:
            ollama_model = "llama2"
        
        print(f"Medical request - Model: {request.model} -> Ollama Model: {ollama_model}")
        
        embedding = download_embeddings()
        vector_store = FAISS.load_local(
            "vectorstores/my_faiss_index",
            embeddings=embedding,
            allow_dangerous_deserialization=True
        )
        retriever = vector_store.as_retriever(search_type="similarity", search_kwargs={"k": 5})
        llm = ChatOllama(model=ollama_model, temperature=0.7)
        
        system_prompt = (
            "You are a Medical assistant for question-answering tasks. "
            "Use the following pieces of retrieved context to answer "
            "the question. If you don't know the answer, say that you "
            "don't know. Use three sentences maximum and keep the "
            "answer concise."
            "\n\n"
            "{context}"
        )

        prompt = ChatPromptTemplate.from_messages(
            [
                ("system", system_prompt),
                ("human", "{input}"),
            ]
        )
        question_answer_chain = create_stuff_documents_chain(llm, prompt)
        rag_chain = create_retrieval_chain(retriever, question_answer_chain)
        
        # Use the user's message from the request
        response = rag_chain.invoke({"input": request.message})
        answer = response["answer"]
        
        return MedicalResponse(response=answer, reasoning=None, error=None)
    
    except Exception as e:
        return MedicalResponse(response="", error=str(e))




if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)