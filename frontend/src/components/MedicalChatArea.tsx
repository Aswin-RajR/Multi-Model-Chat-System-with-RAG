import { useRef, useEffect } from 'react'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import MedicalModelSelector from './MedicalModelSelector'
import './ChatArea.css'
import type { Chat } from '../App'

interface MedicalChatAreaProps {
  chat: Chat | null
  onSendMessage: (message: string) => void
  selectedModel: string
  onModelChange: (modelId: string) => void
  isLoading: boolean
}

function MedicalChatArea({ chat, onSendMessage, selectedModel, onModelChange, isLoading }: MedicalChatAreaProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const hasMessages = chat && chat.messages.length > 0

  useEffect(() => {
    if (hasMessages) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [chat?.messages, isLoading, hasMessages])

  return (
    <div className="chat-area">
      <div className="chat-header">
        <div className="chat-header-left">
          <h1>Medical Chat</h1>
        </div>
        <div className="chat-header-right">
          <MedicalModelSelector selectedModel={selectedModel} onModelChange={onModelChange} />
        </div>
      </div>
      <div className={`chat-messages ${!hasMessages ? 'empty' : ''}`}>
        {chat ? (
          <>
            {chat.messages.length === 0 ? (
              <div className="welcome-message">
                <h2>Where should we begin?</h2>
              </div>
            ) : (
              <>
                {chat.messages.map(message => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                {isLoading && (
                  <div className="typing-indicator">
                    <div className="typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </>
        ) : (
          <div className="welcome-message">
            <h2>Where should we begin?</h2>
          </div>
        )}
      </div>
      <ChatInput onSendMessage={onSendMessage} isCentered={!hasMessages} />
    </div>
  )
}

export default MedicalChatArea

