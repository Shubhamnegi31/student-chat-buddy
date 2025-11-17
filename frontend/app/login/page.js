'use client'
import { useState } from 'react'
import { supabase } from '../../utils/supabaseClient'
import { useRouter } from 'next/navigation'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (data.user) {
          await supabase.from('users').insert([{ id: data.user.id, name: '', email }])
        }
        alert('Check email for verification link (if enabled).')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        router.push('/chat')
      }
    } catch (err) {
      setError(err.message || String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
      <div className="bg-white p-8 rounded-lg shadow w-96">
        <h1 className="text-2xl font-bold text-center mb-4">{isSignup ? 'Sign Up' : 'Login'}</h1>
        <form onSubmit={handleAuth} className="space-y-3">
          {isSignup && (
            <input type="text" placeholder="Full name (optional)" className="w-full p-2 border rounded" />
          )}
          <input value={email} onChange={(e)=>setEmail(e.target.value)} type="email" placeholder="Email" className="w-full p-2 border rounded" required />
          <input value={password} onChange={(e)=>setPassword(e.target.value)} type="password" placeholder="Password" className="w-full p-2 border rounded" required />
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <button disabled={loading} className="w-full bg-blue-600 text-white p-2 rounded">{loading ? 'Loading...' : (isSignup ? 'Sign up' : 'Login')}</button>
        </form>
        <p className="text-center mt-3">
          {isSignup ? 'Have an account?' : "Don't have an account?"}{' '}
          <button onClick={()=>setIsSignup(!isSignup)} className="text-blue-600 underline">{isSignup ? 'Login' : 'Sign up'}</button>
        </p>
      </div>
    </div>
  )
}
