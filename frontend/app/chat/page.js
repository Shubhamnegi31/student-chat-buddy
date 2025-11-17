'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../../utils/supabaseClient'
import { useRouter } from 'next/navigation'

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(null)
  const router = useRouter()

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
    } else {
      setUser(user)
      loadMessages(user.id)
    }
  }

  const loadMessages = async (userId) => {
    try {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true })
      if (data) setMessages(data)
    } catch (err) {
      console.error('Failed to load messages', err)
    }
  }

  const sendMessage = async () => {
    if (!input.trim() || !user) return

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

      const { data: savedMsg } = await supabase
        .from('messages')
        .insert([{
          user_id: user.id,
          message: userMessage,
          response: data.reply,
          sentiment: data.sentiment || 'neutral'
        }])
        .select()

      if (savedMsg && savedMsg[0]) {
        setMessages((prev) => [...prev, savedMsg[0]])
      }
    } catch (error) {
      console.error('Error sending message', error)
      alert('Failed to send message. Make sure backend is running!')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const getSentimentEmoji = (sentiment) => {
    if (sentiment === 'positive') return '😊'
    if (sentiment === 'negative') return '😔'
    return '😐'
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 flex justify-between items-center shadow-lg">
        <h1 className="text-2xl font-bold">💬 Student Chat Buddy</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => router.push('/admin')}
            className="bg-purple-500 px-4 py-2 rounded hover:bg-purple-600 transition"
          >
            Admin
          </button>
          <button
            onClick={handleLogout}
            className="bg-red-500 px-4 py-2 rounded hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-10">
            <p className="text-xl">Start a conversation!</p>
            <p className="text-sm mt-2">Type a message below to chat with your AI buddy</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="space-y-2">
              <div className="flex justify-end">
                <div className="bg-blue-500 text-white px-4 py-2 rounded-lg max-w-md">
                  {msg.message}
                </div>
              </div>
              <div className="flex justify-start items-start space-x-2">
                <div className="bg-white px-4 py-2 rounded-lg max-w-md shadow">
                  {msg.response}
                </div>
                <span className="text-2xl">{getSentimentEmoji(msg.sentiment)}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <div className="bg-white p-4 border-t flex space-x-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Type your message..."
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={loading}
        />
        <button
          onClick={sendMessage}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          disabled={loading}
        >
          {loading ? '...' : 'Send'}
        </button>
      </div>
    </div>
  )
}
