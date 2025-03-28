import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'

const Layout = () => {
  const { isAuthenticated, logout } = useAuth()
  const { settings, isDarkMode } = useSettings()
  const navigate = useNavigate()
  
  const handleLogout = () => {
    logout()
    navigate('/')
  }
  
  return (
    <div className="min-h-screen flex flex-col bg-background dark:bg-background-dark">
      <header className="bg-primary shadow-lg border-b border-primary-light/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            <div className="text-xl font-display font-semibold tracking-tight text-white">
              <Link to="/" className="flex items-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                <span>Meeting Time Zone Visualizer</span>
              </Link>
            </div>
            <nav>
              <ul className="flex space-x-6 text-sm font-medium">
                <li>
                  <Link to="/" className="text-white/90 hover:text-white transition-colors duration-150 py-2">Home</Link>
                </li>
                <li>
                  <Link to="/about" className="text-white/90 hover:text-white transition-colors duration-150 py-2">About</Link>
                </li>
                <li>
                  <Link to="/contact" className="text-white/90 hover:text-white transition-colors duration-150 py-2">Contact</Link>
                </li>
                {isAuthenticated ? (
                  // Links for authenticated users
                  <>
                    <li>
                      <Link to="/dashboard" className="text-white/90 hover:text-white transition-colors duration-150 py-2">Dashboard</Link>
                    </li>
                    <li>
                      <Link to="/settings" className="text-white/90 hover:text-white transition-colors duration-150 py-2">Settings</Link>
                    </li>
                    <li>
                      <button 
                        onClick={handleLogout}
                        className="text-primary bg-white hover:bg-white/90 transition-colors duration-150 px-4 py-1.5 rounded-md font-medium shadow-sm"
                      >
                        Logout
                      </button>
                    </li>
                  </>
                ) : (
                  // Links for non-authenticated users
                  <>
                    <li>
                      <Link to="/login" className="text-white/90 hover:text-white transition-colors duration-150 py-2">Login</Link>
                    </li>
                    <li>
                      <Link 
                        to="/register" 
                        className="bg-white text-primary hover:bg-primary-light/10 hover:text-white transition-colors duration-150 px-4 py-1.5 rounded-md shadow-sm"
                      >
                        Register
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="bg-card dark:bg-card-dark border-t border-border dark:border-border-dark">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                <span className="font-display text-text-primary dark:text-text-primary-dark text-lg">Meeting Time Zone Visualizer</span>
              </div>
              <p className="text-text-secondary dark:text-text-secondary-dark text-sm">&copy; {new Date().getFullYear()} All rights reserved</p>
            </div>
            <div>
              <ul className="flex space-x-6">
                <li>
                  <Link to="/terms" className="text-text-secondary dark:text-text-secondary-dark hover:text-primary transition-colors duration-150 text-sm">Terms</Link>
                </li>
                <li>
                  <Link to="/privacy" className="text-text-secondary dark:text-text-secondary-dark hover:text-primary transition-colors duration-150 text-sm">Privacy</Link>
                </li>
                <li>
                  <Link to="/contact" className="text-text-secondary dark:text-text-secondary-dark hover:text-primary transition-colors duration-150 text-sm">Support</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Layout
