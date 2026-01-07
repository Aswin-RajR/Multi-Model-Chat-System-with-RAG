import { useState, useRef, useEffect } from 'react'
import './ModelSelector.css'

export interface Model {
  id: string
  name: string
  description?: string
}

interface ModelSelectorProps {
  selectedModel: string
  onModelChange: (modelId: string) => void
  models?: Model[]
}

const defaultModels: Model[] = [
  { id: 'Qwen/Qwen3-0.6B', name: 'Qwen3-0.6B', description: 'Most capable model' },
  { id: 'Qwen/Qwen3-4B-Instruct-2507', name: 'Qwen3-4B-Instruct-2507', description: 'Fast and efficient' },
  { id: 'ibm-granite/granite-docling-258M', name: 'granite-docling-258M', description: 'Anthropic AI' },
  { id: 'Qwen/Qwen3-1.7B', name: 'Qwen3-1.7B', description: 'Google AI' },
  { id: 'ibm-granite/granite-4.0-h-tiny', name: 'granite-4.0-h-tiny', description: 'xAI model' },
]

function ModelSelector({ selectedModel, onModelChange, models = defaultModels }: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const selectedModelData = models.find(m => m.id === selectedModel) || models[0]

  return (
    <div className="model-selector" ref={dropdownRef}>
      <button
        className="model-selector-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Select model"
      >
        <span className="model-name">{selectedModelData.name}</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`dropdown-icon ${isOpen ? 'open' : ''}`}
        >
          <path
            d="M4 6L8 10L12 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {isOpen && (
        <div className="model-dropdown">
          {models.map(model => (
            <button
              key={model.id}
              className={`model-option ${selectedModel === model.id ? 'selected' : ''}`}
              onClick={() => {
                onModelChange(model.id)
                setIsOpen(false)
              }}
            >
              <div className="model-option-content">
                <span className="model-option-name">{model.name}</span>
                {model.description && (
                  <span className="model-option-description">{model.description}</span>
                )}
              </div>
              {selectedModel === model.id && (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M13 4L6 11L3 8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default ModelSelector

