import React from 'react'
import { Navigate } from 'react-router-dom'
import { getUserId, getUserType } from '../utils/auth'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredUserType: 'student' | 'company'
}

export default function ProtectedRoute({ children, requiredUserType }: ProtectedRouteProps) {
  const userType = getUserType()
  const userId = getUserId()

  if (!userType || !userId) {
    return <Navigate to="/login" replace />
  }

  if (userType !== requiredUserType) {
    const redirectUrl = userType === 'student' ? '/student/dashboard' : '/company/dashboard'
    return <Navigate to={redirectUrl} replace />
  }

  return <>{children}</>
}
