import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AuthContext from './context/authContext'
import { ToastProvider } from './context/toastContext'

createRoot(document.getElementById('root')).render(
  <AuthContext>
    <ToastProvider>
      <App />
    </ToastProvider>
  </AuthContext>,
)
