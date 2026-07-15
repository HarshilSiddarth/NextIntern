import React, { useEffect, useState } from 'react'
import { Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import PostInternship from './pages/PostInternship'
import StudentDashboard from './pages/StudentDashboard'
import StudentProfile from './pages/StudentProfile'
import CompanyDashboard from './pages/CompanyDashboard'
import ProtectedRoute from './components/ProtectedRoute'
import { getUserId, getUserType, clearSession } from './utils/auth'
import { apiFetch } from './utils/api'

export default function App() {
  const [userType, setUserType] = useState<'student' | 'company' | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const storedUserType = getUserType()
    const storedUserId = getUserId()

    if (storedUserType && storedUserId) {
      const endpoint = storedUserType === 'student' ? '/api/v1/students/me' : '/api/v1/companies/me'
      apiFetch(endpoint, { method: 'GET' })
        .then(() => {
          setUserType(storedUserType)
          setUserId(storedUserId)
        })
        .catch(() => {
          clearSession()
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])

  function logout() {
    clearSession()
    setUserType(null)
    setUserId(null)
    navigate('/login')
  }

  // Hide navbar on login/register pages
  const hideNav = location.pathname === '/login' || location.pathname === '/register'

  if (isLoading) {
  return <div>Loading...</div>
}

  return (
    <div className="min-h-screen bg-white">
      {!hideNav && (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link to="/" className="flex items-center">
                <span className="text-xl font-bold text-blue-600">NextIntern</span>
              </Link>
              <div className="flex items-center space-x-6">
                {!userType && (
                  <>
                    <Link to="/login" className="text-gray-700 hover:text-blue-600 font-medium">Login</Link>
                    <Link to="/register" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium">Sign Up</Link>
                  </>
                )}
                {userType && (
                  <>
                    <div className="text-sm text-gray-600">
                      {userType === 'company' ? '🏢 Company' : '👤 Student'}
                    </div>
                    {userType === 'company' && (
                      <Link to="/company/post-internship" className="text-gray-700 hover:text-blue-600 font-medium">Post Internship</Link>
                    )}
                    {userType === 'student' && (
                      <Link to="/student/profile" className="text-gray-700 hover:text-blue-600 font-medium">My Profile</Link>
                    )}
                    <Link 
                      to={userType === 'student' ? '/student/dashboard' : '/company/dashboard'}
                      className="text-gray-700 hover:text-blue-600 font-medium"
                    >
                      Dashboard
                    </Link>
                    <button onClick={logout} className="text-red-600 hover:text-red-800 font-medium">Logout</button>
                  </>
                )}
              </div>
            </div>
          </div>
        </nav>
      )}
      <main>
        <Routes>
          {/* Home - redirect to dashboard if logged in */}
          <Route 
            path="/" 
            element={
              userType ? (
                <Navigate to={userType === 'student' ? '/student/dashboard' : '/company/dashboard'} replace />
              ) : (
                <Home />
              )
            } 
          />

          {/* Login - redirect to dashboard if already logged in */}
          <Route 
            path="/login" 
            element={userType ? <Navigate to={userType === 'student' ? '/student/dashboard' : '/company/dashboard'} replace /> : <Login />} 
          />

          {/* Register - redirect to dashboard if already logged in */}
          <Route 
            path="/register" 
            element={userType ? <Navigate to={userType === 'student' ? '/student/dashboard' : '/company/dashboard'} replace /> : <Register />} 
          />
          
          {/* Student Routes */}
          <Route 
            path="/student/dashboard" 
            element={
              <ProtectedRoute requiredUserType="student">
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/profile" 
            element={
              <ProtectedRoute requiredUserType="student">
                <StudentProfile />
              </ProtectedRoute>
            } 
          />

          {/* Company Routes */}
          <Route 
            path="/company/dashboard" 
            element={
              <ProtectedRoute requiredUserType="company">
                <CompanyDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/company/post-internship" 
            element={
              <ProtectedRoute requiredUserType="company">
                <PostInternship />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
    </div>
  )
}

