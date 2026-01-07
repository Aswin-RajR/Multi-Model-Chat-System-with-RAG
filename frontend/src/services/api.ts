const API_BASE_URL = 'http://localhost:8000'

export interface ChatRequest {
  model: string
  message: string
  conversation_history?: Array<{
    role: 'user' | 'assistant'
    content: string
  }>
  api_key?: string
}

export interface ChatResponse {
  response: string
  reasoning?: string | null
  error: string | null
}

// Check if backend is available
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
    })

    clearTimeout(timeoutId)
    return response.ok
  } catch (error) {
    console.error('Backend health check failed:', error)
    return false
  }
}

export async function sendChatMessage(request: ChatRequest): Promise<ChatResponse> {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 60000) // 60 second timeout for AI responses

    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: request.model,
        message: request.message,
        conversation_history: request.conversation_history || [],
        api_key: request.api_key || '',
      }),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`)
    }

    const data: ChatResponse = await response.json()
    return data
  } catch (error) {
    console.error('Error sending chat message:', error)

    // Provide more helpful error messages
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return {
        response: '',
        error: 'Cannot connect to backend server. Make sure the backend is running on http://localhost:8000',
      }
    }

    if (error instanceof Error && error.name === 'AbortError') {
      return {
        response: '',
        error: 'Request timeout. The backend server may be slow or unresponsive.',
      }
    }

    return {
      response: '',
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    }
  }
}

export interface MedicalRequest {
  model: string
  message: string
  conversation_history?: Array<{
    role: 'user' | 'assistant'
    content: string
  }>
}

export interface MedicalResponse {
  response: string
  reasoning?: string | null
  error: string | null
}

export async function sendMedicalMessage(request: MedicalRequest): Promise<MedicalResponse> {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 60000) // 60 second timeout for AI responses

    const response = await fetch(`${API_BASE_URL}/medical`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: request.model,
        message: request.message,
        conversation_history: request.conversation_history || [],
      }),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`)
    }

    const data: MedicalResponse = await response.json()
    return data
  } catch (error) {
    console.error('Error sending medical message:', error)

    // Provide more helpful error messages
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return {
        response: '',
        error: 'Cannot connect to backend server. Make sure the backend is running on http://localhost:8000',
      }
    }

    if (error instanceof Error && error.name === 'AbortError') {
      return {
        response: '',
        error: 'Request timeout. The backend server may be slow or unresponsive.',
      }
    }

    return {
      response: '',
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    }
  }
}

