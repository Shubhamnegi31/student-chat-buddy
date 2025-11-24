'use client'
import { useState } from 'react'

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const sendMessage = async () => {
    if (!input.trim()) return
    setLoading(true)

    const userMessage = input
    setInput('')

    try {
      const res = await fetch('http://localhost:4000/api/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage }),
      })

      const data = await res.json()

      setMessages(prev => [
        ...prev,
        { id: Date.now(), message: userMessage, response: data.reply, sentiment: data.sentiment }
      ])
    } catch (error) {
      console.error(error)
      alert("Backend not running!")
    } finally {
      setLoading(false)
    }
  }

  const getSentimentEmoji = (sentiment) => {
    if (sentiment === 'positive') return '😊'
    if (sentiment === 'negative') return '😔'
    return '😐'
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <div className="bg-blue-600 text-white p-4 flex justify-between items-center shadow-lg">
        <h1 className="text-2xl font-bold">💬 Student Chat Buddy</h1>
        <button
          onClick={() => window.location.href = '/admin'}
          className="bg-purple-500 px-4 py-2 rounded hover:bg-purple-600 transition"
        >
          Admin
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className="space-y-2">
            <div className="flex justify-end">
              <div className="bg-blue-500 text-white px-4 py-2 rounded-lg max-w-md">{msg.message}</div>
            </div>
            <div className="flex justify-start items-start space-x-2">
              <div className="bg-white px-4 py-2 rounded-lg max-w-md shadow">{msg.response}</div>
              <span className="text-2xl">{getSentimentEmoji(msg.sentiment)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-4 border-t flex space-x-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyPress={e => e.key === 'Enter' && sendMessage()}
          className="flex-1 px-4 py-2 border rounded-lg"
          placeholder="Type a message..."
          disabled={loading}
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg"
        >
          {loading ? '...' : 'Send'}
        </button>
      </div>
    </div>
  )
}
