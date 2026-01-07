# BYTZ Backend API

A FastAPI-based backend for the BYTZ chat system, integrating with the Bytez SDK and Ollama for medical AI capabilities.

## Features

- **Bytez Integration**: Connects to the Bytez platform for high-performance LLM inference.
- **Medical RAG**: Implements a Retrieval-Augmented Generation (RAG) system using FAISS and LangChain for medical queries.
- **FastAPI**: Modern, fast web framework for building APIs with Python.

## Prerequisites

- Python 3.8+
- [Ollama](https://ollama.com/) (for medical chat functionality)
- Bytez API Key (obtain from [bytez.com](https://bytez.com))

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the Server**:
   ```bash
   python main.py
   ```
   The server will start on `http://localhost:8000`.

## API Endpoints

- `POST /chat`: General chat endpoint. Requires a `model`, `message`, and `api_key`.
- `POST /medical`: Medical specialty chat. Uses local Ollama models and vector database.
- `GET /health`: Check if the service is running.

## Security Note

**Important**: This backend does not store your API keys. They must be passed from the frontend for each request. Never hardcode your API key in the source files.
