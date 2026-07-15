import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiFetch } from '../utils/api'
import { setSession } from '../utils/auth'

export default function Register() {
  const [registerType, setRegisterType] = useState<'student' | 'company'>('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [studentName, setStudentName] = useState('')
  const [studentUniversity, setStudentUniversity] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [companyDescription, setCompanyDescription] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      let endpoint = ''
      let body = {}

      if (registerType === 'student') {
        endpoint = '/api/v1/auth/register/student'
        body = {
          email,
          password,
          full_name: studentName,
          university: studentUniversity
        }
      } else {
        endpoint = '/api/v1/auth/register/company'
        body = {
          email,
          password,
          name: companyName,
          description: companyDescription
        }
      }

      console.log(`Registering ${registerType}...`)

      const data = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(body)
      })
      console.log('Registration response:', data)

      const storedId = registerType === 'student' ? String(data.student_id) : String(data.company_id)
      setSession(registerType, storedId, data.access_token)
      
      if (registerType === 'student') {
        // Force hard refresh to update navbar
        window.location.href = '/student/profile'
      } else {
        // Force hard refresh to update navbar
        window.location.href = '/company/dashboard'
      }
    } catch (err: any) {
      console.error('Registration error:', err)
      setError(err.message || 'Registration failed')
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

          <h2 className="text-3xl font-bold text-white mt-6 mb-6">Create Account</h2>

          {/* Register Type Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => {
                setRegisterType('student')
                setError(null)
              }}
              className={`flex-1 py-3 rounded-lg font-medium transition ${
                registerType === 'student'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              👤 Student
            </button>
            <button
              onClick={() => {
                setRegisterType('company')
                setError(null)
              }}
              className={`flex-1 py-3 rounded-lg font-medium transition ${
                registerType === 'company'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              🏢 Company
            </button>
          </div>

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

            {registerType === 'student' && (
              <>
                <div>
                  <label className="block text-white text-sm font-medium mb-2">Full Name</label>
                  <input
                    type="text"
                    className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition"
                    placeholder="John Doe"
                    value={studentName}
                    onChange={e => setStudentName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-white text-sm font-medium mb-2">University (Optional)</label>
                  <input
                    type="text"
                    className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition"
                    placeholder="Your University"
                    value={studentUniversity}
                    onChange={e => setStudentUniversity(e.target.value)}
                  />
                </div>
              </>
            )}

            {registerType === 'company' && (
              <>
                <div>
                  <label className="block text-white text-sm font-medium mb-2">Company Name</label>
                  <input
                    type="text"
                    className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition"
                    placeholder="Your Company"
                    value={companyName}
                    onChange={e => setCompanyName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-white text-sm font-medium mb-2">Description (Optional)</label>
                  <textarea
                    className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition"
                    placeholder="About your company"
                    value={companyDescription}
                    onChange={e => setCompanyDescription(e.target.value)}
                    rows={3}
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-gray-300 text-center text-sm mt-6">
            Already have an account? <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold">Sign in here</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
