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
      <header className="bg-white dark:bg-background-dark shadow-md border-b border-border/30 dark:border-border-dark/30 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            <div className="text-xl font-display font-semibold tracking-tight text-primary dark:text-primary-light">
              <Link to="/" className="flex items-center space-x-2 hover:opacity-90 transition-opacity">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                <span className="font-display tracking-wide">Meeting TZ Visualizer</span>
              </Link>
            </div>
            <nav className="flex items-center">
              <ul className="hidden md:flex items-center space-x-8 text-sm font-medium mr-6">
                <li>
                  <Link to="/" className="text-text-primary dark:text-text-primary-dark hover:text-primary dark:hover:text-primary-light transition-colors duration-150 font-sans tracking-wide">Home</Link>
                </li>
                <li>
                  <Link to="/about" className="text-text-primary dark:text-text-primary-dark hover:text-primary dark:hover:text-primary-light transition-colors duration-150 font-sans tracking-wide">About</Link>
                </li>
                <li>
                  <Link to="/contact" className="text-text-primary dark:text-text-primary-dark hover:text-primary dark:hover:text-primary-light transition-colors duration-150 font-sans tracking-wide">Contact</Link>
                </li>
                {isAuthenticated && (
                  <li>
                    <Link to="/dashboard" className="text-text-primary dark:text-text-primary-dark hover:text-primary dark:hover:text-primary-light transition-colors duration-150 font-sans tracking-wide">Dashboard</Link>
                  </li>
                )}
              </ul>
              <div className="flex items-center">
                {isAuthenticated ? (
                  <div className="flex items-center space-x-6">
                    <Link to="/dashboard" className="text-text-primary dark:text-text-primary-dark hover:text-primary dark:hover:text-primary-light transition-colors duration-150 md:hidden font-sans tracking-wide">
                      Dashboard
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="text-white bg-primary dark:bg-primary-dark hover:bg-primary/90 dark:hover:bg-primary-dark/90 transition-colors duration-150 px-4 py-1.5 rounded-md font-sans font-medium tracking-wide shadow-sm"
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <Link 
                    to="/login" 
                    className="bg-primary dark:bg-primary-dark text-white hover:bg-primary/90 dark:hover:bg-primary-dark/90 transition-colors duration-150 px-5 py-1.5 rounded-md shadow-sm font-sans font-medium tracking-wide flex items-center"
                  >
                    <span>Sign In</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1.5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </Link>
                )}
              </div>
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
