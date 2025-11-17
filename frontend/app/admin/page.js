'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../../utils/supabaseClient'
import { useRouter } from 'next/navigation'

export default function Admin() {
  const [messages, setMessages] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const router = useRouter()

  useEffect(() => {
    checkAdmin()
    loadData()
  }, [])

  const checkAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
    }
  }

  const loadData = async () => {
    setLoading(true)
    
    // Load all messages with user info
    const { data: messagesData } = await supabase
      .from('messages')
      .select(`
        *,
        users (name, email)
      `)
      .order('created_at', { ascending: false })
    
    // Load all users
    const { data: usersData } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (messagesData) setMessages(messagesData)
    if (usersData) setUsers(usersData)
    setLoading(false)
  }

  const getSentimentColor = (sentiment) => {
    if (sentiment === 'positive') return 'bg-green-100 text-green-800'
    if (sentiment === 'negative') return 'bg-red-100 text-red-800'
    return 'bg-gray-100 text-gray-800'
  }

  const getSentimentEmoji = (sentiment) => {
    if (sentiment === 'positive') return '😊'
    if (sentiment === 'negative') return '😔'
    return '😐'
  }

  const filteredMessages = messages.filter(msg => {
    const matchesFilter = filter === 'all' || msg.sentiment === filter
    const matchesSearch = 
      msg.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.response.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (msg.users?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    
    return matchesFilter && matchesSearch
  })

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const stats = {
    totalMessages: messages.length,
    totalUsers: users.length,
    positive: messages.filter(m => m.sentiment === 'positive').length,
    negative: messages.filter(m => m.sentiment === 'negative').length,
    neutral: messages.filter(m => m.sentiment === 'neutral').length,
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">📊 Admin Dashboard</h1>
            <p className="text-blue-100 mt-1">Monitor all chat conversations</p>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={() => router.push('/chat')}
              className="bg-blue-500 px-4 py-2 rounded hover:bg-blue-400 transition"
            >
              Go to Chat
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500 px-4 py-2 rounded hover:bg-red-600 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-gray-500 text-sm">Total Messages</div>
            <div className="text-3xl font-bold text-blue-600">{stats.totalMessages}</div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-gray-500 text-sm">Total Users</div>
            <div className="text-3xl font-bold text-purple-600">{stats.totalUsers}</div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-gray-500 text-sm">Positive 😊</div>
            <div className="text-3xl font-bold text-green-600">{stats.positive}</div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-gray-500 text-sm">Neutral 😐</div>
            <div className="text-3xl font-bold text-gray-600">{stats.neutral}</div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-gray-500 text-sm">Negative 😔</div>
            <div className="text-3xl font-bold text-red-600">{stats.negative}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="Search messages, users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Sentiments</option>
              <option value="positive">Positive 😊</option>
              <option value="neutral">Neutral 😐</option>
              <option value="negative">Negative 😔</option>
            </select>

            <button
              onClick={loadData}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Messages Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Message</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Response</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sentiment</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredMessages.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      No messages found
                    </td>
                  </tr>
                ) : (
                  filteredMessages.map((msg) => (
                    <tr key={msg.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {msg.users?.name || 'Unknown'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {msg.users?.email || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {msg.message}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {msg.response}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSentimentColor(msg.sentiment)}`}>
                          {getSentimentEmoji(msg.sentiment)} {msg.sentiment}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(msg.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* User List */}
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">👥 Registered Users</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {users.map((user) => (
              <div key={user.id} className="border rounded-lg p-4 hover:shadow-md transition">
                <div className="font-semibold text-gray-900">{user.name}</div>
                <div className="text-sm text-gray-500">{user.email}</div>
                <div className="text-xs text-gray-400 mt-2">
                  Joined: {new Date(user.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
