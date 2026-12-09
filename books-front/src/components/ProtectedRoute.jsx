import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import useAuthStore from '../stores/authStore'

export default function ProtectedRoute({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const accessToken = useAuthStore((state) => state.accessToken)

  useEffect(() => {
    if (!accessToken) {
      sessionStorage.setItem(
        'redirectAfterLogin',
        JSON.stringify({ path: location.pathname, state: location.state }),
      )
      navigate('/login')
    }
  }, [accessToken, navigate, location])

  if (!accessToken) return null
  return children
}
