// Chat synchronization utility functions

export const syncChatWithBackend = async (chatData) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  
  if (!user.id) return false
  
  try {
    const response = await fetch(`http://localhost:8080/api/chat-history/${user.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(chatData)
    })
    
    return response.ok
  } catch (error) {
    console.error('Failed to sync chat:', error)
    return false
  }
}

export const loadChatHistoryFromBackend = async () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  
  if (!user.id) return null
  
  try {
    const response = await fetch(`http://localhost:8080/api/chat-history/${user.id}`)
    
    if (response.ok) {
      return await response.json()
    }
  } catch (error) {
    console.error('Failed to load chat history:', error)
  }
  
  return null
}