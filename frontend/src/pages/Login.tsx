import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiFetch } from '../utils/api'
import { setSession } from '../utils/auth'

export default function Login() {
  const [loginType, setLoginType] = useState<'student' | 'company'>('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const endpoint = loginType === 'student' ? '/api/v1/auth/login/student' : '/api/v1/auth/login/company'
      
      console.log(`Attempting ${loginType} login...`)
      
      const res = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify({ email, password })
      })
      
      const data = res
      console.log('Login response:', data)

      const storedId = loginType === 'student' ? String(data.student_id) : String(data.company_id)
      setSession(loginType, storedId, data.access_token)
      
      if (loginType === 'student') {
        // Force hard refresh to update navbar
        window.location.href = '/student/profile'
      } else {
        // Force hard refresh to update navbar
        window.location.href = '/company/dashboard'
      }
    } catch (err: any) {
      console.error('Login error:', err)
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center px-4">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 right-10 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
          {/* Logo */}
          <Link to="/" className="inline-block text-white">
            <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">NextIntern</span>
          </Link>

          <h2 className="text-3xl font-bold text-white mt-6 mb-6">Sign In</h2>

          {/* Login Type Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => {
                setLoginType('student')
                setError(null)
              }}
              className={`flex-1 py-3 rounded-lg font-medium transition ${
                loginType === 'student'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              👤 Student
            </button>
            <button
              onClick={() => {
                setLoginType('company')
                setError(null)
              }}
              className={`flex-1 py-3 rounded-lg font-medium transition ${
                loginType === 'company'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              🏢 Company
            </button>
          </div>

          <p className="text-gray-300 mb-6 text-sm">
            {loginType === 'student' ? 'Sign in to your student account' : 'Sign in to your company account'}
          </p>

          {error && (
            <div className="mb-6 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-white text-sm font-medium mb-2">Email Address</label>
              <input
                type="email"
                className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-white text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-gray-300 text-center text-sm mt-6">
            Don't have an account? <Link to="/register" className="text-blue-400 hover:text-blue-300 font-semibold">Sign up here</Link>
          </p>
        </div>

        {/* Additional Info */}
        <div className="mt-8 grid grid-cols-3 gap-4 px-4">
          <div className="text-center">
            <div className="text-2xl mb-2">⚡</div>
            <p className="text-white text-xs">Instant Access</p>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-2">🔒</div>
            <p className="text-white text-xs">Secure</p>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-2">📱</div>
            <p className="text-white text-xs">Mobile Ready</p>
          </div>
        </div>
      </div>
    </div>
  )
}
