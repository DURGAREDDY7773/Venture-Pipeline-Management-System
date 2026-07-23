import { useState, useEffect } from 'react'
import { normalizeRole } from '@/lib/rbac'

interface User {
  id: string
  email: string
  firstName?: string
  lastName?: string
  name?: string
  image?: string
  role: string
}

interface AuthState {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true,
    isAuthenticated: false,
  })

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const response = await fetch('/backend/api/users', {
        credentials: 'include',
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.user) {
          const sourceUser = data.user as {
            id?: string
            email?: string
            firstName?: string
            lastName?: string
            name?: string
            image?: string
            role?: string | null
          }

          const fallbackNameParts = sourceUser.name?.split(/\s+/).filter(Boolean) ?? []
          const normalizedRole = normalizeRole(sourceUser.role)

          setAuthState({
            user: {
              id: sourceUser.id || '',
              email: sourceUser.email || '',
              firstName: sourceUser.firstName || fallbackNameParts[0] || '',
              lastName: sourceUser.lastName || fallbackNameParts.slice(1).join(' ') || '',
              name: sourceUser.name,
              image: sourceUser.image,
              role: normalizedRole || sourceUser.role || '',
            },
            loading: false,
            isAuthenticated: true,
          })
          return
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error)
    }

    setAuthState({
      user: null,
      loading: false,
      isAuthenticated: false,
    })
  }

  const logout = async () => {
    try {
      await fetch('/backend/api/auth/login', {
        method: 'DELETE',
        credentials: 'include',
      })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setAuthState({
        user: null,
        loading: false,
        isAuthenticated: false,
      })
      // Redirect to login page
      window.location.href = '/auth/login'
    }
  }

  return {
    ...authState,
    logout,
    refresh: checkAuth,
  }
}
