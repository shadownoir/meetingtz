import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Layout = () => {
  const { isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  
  const handleLogout = () => {
    logout()
    navigate('/')
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-primary text-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="text-xl font-bold">
              <Link to="/">Meeting Time Zone Visualizer</Link>
            </div>
            <nav>
              <ul className="flex space-x-6">
                <li>
                  <Link to="/" className="hover:text-gray-200 transition duration-200">Home</Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-gray-200 transition duration-200">Contact</Link>
                </li>
                {isAuthenticated ? (
                  // Links for authenticated users
                  <>
                    <li>
                      <Link to="/dashboard" className="hover:text-gray-200 transition duration-200">Dashboard</Link>
                    </li>
                    <li>
                      <button 
                        onClick={handleLogout}
                        className="hover:text-gray-200 transition duration-200 bg-transparent border-none cursor-pointer"
                      >
                        Logout
                      </button>
                    </li>
                  </>
                ) : (
                  // Links for non-authenticated users
                  <>
                    <li>
                      <Link to="/login" className="hover:text-gray-200 transition duration-200">Login</Link>
                    </li>
                    <li>
                      <Link to="/register" className="hover:text-gray-200 transition duration-200">Register</Link>
                    </li>
                  </>
                )}
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8">
        <Outlet />
      </main>

      <footer className="bg-gray-100 border-t">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-600">&copy; {new Date().getFullYear()} Meeting Time Zone Visualizer</p>
            </div>
            <div>
              <ul className="flex space-x-4">
                <li>
                  <Link to="/terms" className="text-gray-600 hover:text-primary transition duration-200">Terms of Service</Link>
                </li>
                <li>
                  <Link to="/privacy" className="text-gray-600 hover:text-primary transition duration-200">Privacy Policy</Link>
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
