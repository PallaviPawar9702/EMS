import { useAuth } from '../context/authContext'
import {Navigate} from 'react-router-dom'
import LoadingState from '../components/ui/LoadingState'

const PrivateRoutes = ({children}) => {
  const {user, loading} = useAuth()

  if(loading){
    return <main className="login-shell"><LoadingState /></main>
  }

  return user ? children : <Navigate to ="/login"/>
}

export default PrivateRoutes