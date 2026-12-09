
import { useAuth } from "./modules/auth/context/AuthContext"
import AuthPage from "./modules/auth/components/AuthPage"
import Dashboard from "./modules/auth/components/Dashboard"

function App() {
  const { isAuthenticated } = useAuth()

  return isAuthenticated ? <Dashboard /> : <AuthPage />
}

export default App
