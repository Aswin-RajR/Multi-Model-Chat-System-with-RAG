import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import ChatArea from './components/ChatArea'
import MedicalChatArea from './components/MedicalChatArea'
import ApiKeySettings from './components/ApiKeySettings'
import { sendChatMessage, sendMedicalMessage } from './services/api'
import './App.css'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  reasoning?: string
  timestamp: Date
}

export interface Chat {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  isMedical?: boolean
}

function App() {
  const [chats, setChats] = useState<Chat[]>([])
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState<string>('Qwen/Qwen3-0.6B')
  const [selectedMedicalModel, setSelectedMedicalModel] = useState<string>('llama2')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [apiKey, setApiKey] = useState<string>('')

  // Load API key from localStorage on mount
  useEffect(() => {
    const savedApiKey = localStorage.getItem('bytez_api_key')
    if (savedApiKey) {
      setApiKey(savedApiKey)
    }
  }, [])

  // Save API key to localStorage when it changes
  const handleApiKeyChange = (newApiKey: string) => {
    setApiKey(newApiKey)
    localStorage.setItem('bytez_api_key', newApiKey)
  }

  const activeChat = chats.find(chat => chat.id === activeChatId) || null

  const createNewChat = () => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date(),
      isMedical: false
    }
    setChats(prev => [newChat, ...prev])
    setActiveChatId(newChat.id)
  }

  const createMedicalChat = () => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: 'Medical Chat',
      messages: [],
      createdAt: new Date(),
      isMedical: true
    }
    setChats(prev => [newChat, ...prev])
    setActiveChatId(newChat.id)
  }

  const updateChat = (chatId: string, updates: Partial<Chat>) => {
    setChats(prev => prev.map(chat =>
      chat.id === chatId ? { ...chat, ...updates } : chat
    ))
  }

  const addMessage = (chatId: string, message: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date()
    }

    setChats(prev => prev.map(chat => {
      if (chat.id === chatId) {
        const updatedChat = {
          ...chat,
          messages: [...chat.messages, newMessage]
        }
        // Update title if it's still "New Chat" or "Medical Chat" and user sent first message
        if ((chat.title === 'New Chat' || chat.title === 'Medical Chat') && message.role === 'user') {
          updatedChat.title = message.content.slice(0, 50) || chat.title
        }
        return updatedChat
      }
      return chat
    }))
  }

  const deleteChat = (chatId: string) => {
    setChats(prev => prev.filter(chat => chat.id !== chatId))
    if (activeChatId === chatId) {
      setActiveChatId(chats.length > 1 ? chats.find(c => c.id !== chatId)?.id || null : null)
    }
  }

  const isMedicalChat = activeChat?.isMedical || false

  return (
    <div className="app">
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={setActiveChatId}
        onCreateChat={createNewChat}
        onCreateMedicalChat={createMedicalChat}
        onDeleteChat={deleteChat}
      />
      {isMedicalChat ? (
        <MedicalChatArea
          chat={activeChat}
          selectedModel={selectedMedicalModel}
          onModelChange={setSelectedMedicalModel}
          isLoading={isLoading}
          onSendMessage={async (message) => {
            let chatId = activeChatId

            // Create new medical chat if none exists
            if (!chatId) {
              createMedicalChat()
              chatId = Date.now().toString()
              setActiveChatId(chatId)
              // Wait a bit for state to update
              await new Promise(resolve => setTimeout(resolve, 0))
            }

            // Add user message
            addMessage(chatId, { role: 'user', content: message })

            // Get updated chat with the new user message for conversation history
            const currentChat = chats.find(c => c.id === chatId)
            const conversationHistory = currentChat
              ? [...currentChat.messages, { role: 'user' as const, content: message }]
                .slice(-10)  // Last 10 messages for context
                .map(msg => ({
                  role: msg.role,
                  content: msg.content
                }))
              : [{ role: 'user' as const, content: message }]

            // Set loading state
            setIsLoading(true)

            // Call Medical API to get response
            try {
              const response = await sendMedicalMessage({
                model: selectedMedicalModel,
                message: message,
                conversation_history: conversationHistory
              })

              if (response.error) {
                addMessage(chatId, {
                  role: 'assistant',
                  content: `Error: ${response.error}`
                })
              } else {
                addMessage(chatId, {
                  role: 'assistant',
                  content: response.response || 'No response received',
                  reasoning: response.reasoning || undefined
                })
              }
            } catch (error) {
              addMessage(chatId, {
                role: 'assistant',
                content: `Failed to get response: ${error instanceof Error ? error.message : 'Unknown error'}`
              })
            } finally {
              setIsLoading(false)
            }
          }}
        />
      ) : (
        <ChatArea
          chat={activeChat}
          selectedModel={selectedModel}
          onModelChange={setSelectedModel}
          isLoading={isLoading}
          apiKey={apiKey}
          onApiKeyChange={handleApiKeyChange}
          onSendMessage={async (message) => {
            let chatId = activeChatId

            // Create new chat if none exists
            if (!chatId) {
              createNewChat()
              chatId = Date.now().toString()
              setActiveChatId(chatId)
              // Wait a bit for state to update
              await new Promise(resolve => setTimeout(resolve, 0))
            }

            // Add user message
            addMessage(chatId, { role: 'user', content: message })

            // Get updated chat with the new user message for conversation history
            // We need to get the chat after state update, so we'll construct it manually
            const currentChat = chats.find(c => c.id === chatId)
            const conversationHistory = currentChat
              ? [...currentChat.messages, { role: 'user' as const, content: message }]
                .slice(-10)  // Last 10 messages for context
                .map(msg => ({
                  role: msg.role,
                  content: msg.content
                }))
              : [{ role: 'user' as const, content: message }]

            // Set loading state
            setIsLoading(true)

            // Call API to get response
            try {
              const response = await sendChatMessage({
                model: selectedModel,
                message: message,
                conversation_history: conversationHistory,
                api_key: apiKey
              })

              if (response.error) {
                addMessage(chatId, {
                  role: 'assistant',
                  content: `Error: ${response.error}`
                })
              } else {
                addMessage(chatId, {
                  role: 'assistant',
                  content: response.response || 'No response received',
                  reasoning: response.reasoning || undefined
                })
              }
            } catch (error) {
              addMessage(chatId, {
                role: 'assistant',
                content: `Failed to get response: ${error instanceof Error ? error.message : 'Unknown error'}`
              })
            } finally {
              setIsLoading(false)
            }
          }}
        />
      )}
    </div>
  )
}

export default App

