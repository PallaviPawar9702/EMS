import { useAuth } from '../context/authContext'
import { Navigate } from 'react-router-dom'
import LoadingState from '../components/ui/LoadingState'

const RoleBaseRoutes = ({children, requiredRole}) => {
  const {user, loading} = useAuth()

  if(loading){
    return <main className="login-shell"><LoadingState /></main>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if(!requiredRole.includes(user.role)){
    return <Navigate to="/unauthorized" replace />
  }

  return children
  
}

export default RoleBaseRoutes