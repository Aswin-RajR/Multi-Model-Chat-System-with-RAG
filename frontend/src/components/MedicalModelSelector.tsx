import { useState, useRef, useEffect } from 'react'
import './ModelSelector.css'

export interface MedicalModel {
  id: string
  name: string
  description?: string
}

interface MedicalModelSelectorProps {
  selectedModel: string
  onModelChange: (modelId: string) => void
  models?: MedicalModel[]
}

const defaultMedicalModels: MedicalModel[] = [
  { id: 'llama2', name: 'Llama 2', description: 'Meta AI - Medical assistant' },
  { id: 'llama3', name: 'Llama 3', description: 'Meta AI - Latest model' },
  { id: 'llama3.1:8b', name: 'Llama3.1:8b', description: 'Meta AI - Latest model' },
]

function MedicalModelSelector({ selectedModel, onModelChange, models = defaultMedicalModels }: MedicalModelSelectorProps) {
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
        aria-label="Select medical model"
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

export default MedicalModelSelector

