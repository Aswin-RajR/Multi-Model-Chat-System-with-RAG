import { useState } from 'react'
import './Sidebar.css'

interface Chat {
  id: string
  title: string
  messages: unknown[]
  createdAt: Date
}

interface SidebarProps {
  chats: Chat[]
  activeChatId: string | null
  onSelectChat: (chatId: string) => void
  onCreateChat: () => void
  onCreateMedicalChat: () => void
  onDeleteChat: (chatId: string) => void
}

function Sidebar({ chats, activeChatId, onSelectChat, onCreateChat, onCreateMedicalChat, onDeleteChat }: SidebarProps) {
  const [hoveredChatId, setHoveredChatId] = useState<string | null>(null)

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-buttons">
          <button className="new-chat-button" onClick={onCreateChat}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 3V13M3 8H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            New Chat
          </button>
          <button className="medical-chat-button" onClick={onCreateMedicalChat}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 2V14M2 8H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.5" fill="none"/>
            </svg>
            Medical Chat
          </button>
        </div>
      </div>
      <div className="sidebar-chats">
        {chats.map(chat => (
          <div
            key={chat.id}
            className={`chat-item ${activeChatId === chat.id ? 'active' : ''}`}
            onClick={() => onSelectChat(chat.id)}
            onMouseEnter={() => setHoveredChatId(chat.id)}
            onMouseLeave={() => setHoveredChatId(null)}
          >
            <span className="chat-title">{chat.title}</span>
            {hoveredChatId === chat.id && (
              <button
                className="delete-chat-button"
                onClick={(e) => {
                  e.stopPropagation()
                  onDeleteChat(chat.id)
                }}
                aria-label="Delete chat"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3.5 3.5L10.5 10.5M10.5 3.5L3.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            )}
          </div>
        ))}
        {chats.length === 0 && (
          <div className="empty-state">
            <p>No chats yet</p>
            <p className="empty-state-hint">Create a new chat to get started</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Sidebar

