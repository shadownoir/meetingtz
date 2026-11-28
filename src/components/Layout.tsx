import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState, useRef, useEffect } from 'react'
import { newsletterApi } from '../services/api';

const Layout = () => {
  const { isAuthenticated, logout, user } = useAuth()
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  
  const handleLogout = () => {
    logout()
    navigate('/')
  }
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])
  
  // Newsletter subscription state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isNewsletterLoading, setIsNewsletterLoading] = useState(false);
  const [newsletterMessage, setNewsletterMessage] = useState('');
  const [newsletterError, setNewsletterError] = useState(false);

  // Handle newsletter submission
  const handleNewsletterSubmit = async () => {
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!newsletterEmail || !emailRegex.test(newsletterEmail)) {
      setNewsletterMessage('Please enter a valid email address');
      setNewsletterError(true);
      return;
    }

    setIsNewsletterLoading(true);
    setNewsletterMessage('');
    setNewsletterError(false);

    try {
      const response = await newsletterApi.subscribe(newsletterEmail);
      
      setNewsletterMessage(response.message || 'Successfully subscribed!');
      setNewsletterError(false);
      setNewsletterEmail(''); // Clear the input on success
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      let errorMessage = 'Failed to subscribe. Please try again.';
      
      if (error instanceof Error) {
        errorMessage = error.message || errorMessage;
      }
      
      setNewsletterMessage(errorMessage);
      setNewsletterError(true);
    } finally {
      setIsNewsletterLoading(false);
    }
  };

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
                {isAuthenticated && (
                  <>
                    <li>
                      <Link to="/dashboard" className="text-text-primary dark:text-text-primary-dark hover:text-primary dark:hover:text-primary-light transition-colors duration-150 font-sans tracking-wide">Dashboard</Link>
                    </li>
                    <li>
                      <Link to="/timezones" className="text-text-primary dark:text-text-primary-dark hover:text-primary dark:hover:text-primary-light transition-colors duration-150 font-sans tracking-wide">Timezones</Link>
                    </li>
                  </>
                )}
              </ul>
              <div className="flex items-center">
                {isAuthenticated ? (
                  <div className="relative" ref={dropdownRef}>
                    <button 
                      className="flex items-center space-x-2 focus:outline-none"
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                    >
                      <div className="w-8 h-8 rounded-full bg-primary/20 dark:bg-primary-light/20 flex items-center justify-center overflow-hidden border border-border/30 dark:border-border-dark/30">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary dark:text-primary-light" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <span className="text-text-primary dark:text-text-primary-dark font-medium text-sm hidden md:block">
                        {user?.fullName}
                      </span>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-text-secondary dark:text-text-secondary-dark" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                    
                    {/* Dropdown menu */}
                    {dropdownOpen && (
                      <div className="absolute right-0 mt-2 w-48 py-2 bg-white dark:bg-card-dark rounded-md shadow-lg border border-border/20 dark:border-border-dark/30 z-50">
                        <Link 
                          to="/settings"
                          className="block px-4 py-2 text-sm text-text-primary dark:text-text-primary-dark hover:bg-background/50 dark:hover:bg-background-dark/50"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <div className="flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                            </svg>
                            Settings
                          </div>
                        </Link>
                        <Link 
                          to="/profile"
                          className="block px-4 py-2 text-sm text-text-primary dark:text-text-primary-dark hover:bg-background/50 dark:hover:bg-background-dark/50"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <div className="flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                            </svg>
                            My Profile
                          </div>
                        </Link>
                        <div className="border-t border-border/20 dark:border-border-dark/30 my-1"></div>
                        <button 
                          onClick={() => {
                            setDropdownOpen(false)
                            handleLogout()
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-text-primary dark:text-text-primary-dark hover:bg-background/50 dark:hover:bg-background-dark/50"
                        >
                          <div className="flex items-center text-error dark:text-error-light">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V7.414l-5-5H3zm6.293 11.293a1 1 0 101.414 1.414l4-4a1 1 0 000-1.414l-4-4a1 1 0 00-1.414 1.414L11.586 10l-2.293 2.293z" clipRule="evenodd" />
                            </svg>
                            Logout
                          </div>
                        </button>
                      </div>
                    )}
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

      <footer className="bg-card dark:bg-card-dark text-text-primary dark:text-text-primary-dark py-12 relative">
        <div className="container mx-auto px-6">
          {/* Back to top button */}
          <a 
            href="#" 
            className="absolute right-4 bottom-4 bg-primary hover:bg-primary/80 dark:bg-primary-light dark:hover:bg-primary-light/80 text-white dark:text-gray-800 p-2 rounded-sm transition-colors"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
          </a>
          
          {/* Social media icons - hidden for now */}
          {/* <div className="flex justify-end mb-8 space-x-4">
            <a href="#" className="text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light transition-colors">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd"></path>
              </svg>
            </a>
            <a href="#" className="text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light transition-colors">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"></path>
              </svg>
            </a>
            <a href="#" className="text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light transition-colors">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75-4.365-9.75-9.75-9.75zm8.498 17.671h-3.004c-1.103 0-2-.897-2-2s.897-2 2-2 2 .897 2 2-.897 2-2 2zm-7.004 0h-3.004c-1.103 0-2-.897-2-2s.897-2 2-2 2 .897 2 2-.897 2-2 2z" clipRule="evenodd"></path>
              </svg>
            </a>
            <a href="#" className="text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light transition-colors">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"></path>
              </svg>
            </a>
          </div> */}
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Quick Links Column */}
            <div>
              <h3 className="text-text-primary dark:text-text-primary-dark font-medium mb-4 text-lg">Quick Links</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/" className="text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light transition-colors text-sm">Home</Link>
                </li>
                <li>
                  <Link to="/about" className="text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light transition-colors text-sm">About</Link>
                </li>
                <li>
                  <Link to="/terms" className="text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light transition-colors text-sm">Terms</Link>
                </li>
                <li>
                  <Link to="/privacy" className="text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light transition-colors text-sm">Privacy</Link>
                </li>
                <li>
                  <Link to="/contact" className="text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light transition-colors text-sm">Contact</Link>
                </li>
              </ul>
            </div>
            
            {/* Contact Us Column */}
            <div>
              <h3 className="text-text-primary dark:text-text-primary-dark font-medium mb-4 text-lg">Contact Us</h3>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mt-0.5 text-primary dark:text-primary-light mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  <a href="https://github.com/shadownoir/meetingtz/issues" target="_blank" rel="noopener noreferrer" className="text-text-secondary dark:text-text-secondary-dark text-sm hover:text-primary dark:hover:text-primary-light transition-colors">GitHub Issues</a>
                </li>
              </ul>
            </div>
            
            {/* Newsletter Column */}
            <div>
              <h3 className="text-text-primary dark:text-text-primary-dark font-medium mb-4 text-lg">Join Newsletter</h3>
              <div className="mb-3">
                <input 
                  type="email" 
                  placeholder="Your email address" 
                  className="w-full bg-background/80 dark:bg-background-dark/80 border border-border dark:border-border-dark rounded-sm p-2 text-text-primary dark:text-text-primary-dark text-sm focus:outline-none focus:border-primary dark:focus:border-primary-light focus:ring-1 focus:ring-primary dark:focus:ring-primary-light"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
              </div>
              {newsletterMessage && (
                <div className={`mb-2 text-xs ${newsletterError ? 'text-error dark:text-error-light' : 'text-green-600 dark:text-green-400'}`}>
                  {newsletterMessage}
                </div>
              )}
              <button 
                className={`bg-primary hover:bg-primary/90 dark:bg-primary-light dark:hover:bg-primary-light/90 text-white dark:text-gray-800 py-2 px-4 rounded-sm text-sm transition-colors flex items-center ${isNewsletterLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                onClick={handleNewsletterSubmit}
                disabled={isNewsletterLoading}
              >
                {isNewsletterLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white dark:text-gray-800" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : 'Sign up'}
              </button>
            </div>
          </div>
          
          {/* Copyright section */}
          <div className="border-t border-border/30 dark:border-border-dark/30 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary dark:text-primary-light mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              <span className="text-text-secondary dark:text-text-secondary-dark text-sm">© {new Date().getFullYear()} MeetingTZ. Released under the MIT License.</span>
            </div>
            <div className="text-text-secondary dark:text-text-secondary-dark text-sm">
              Developed by <a href="https://github.com/shadownoir" target="_blank" rel="noopener noreferrer" className="text-primary dark:text-primary-light hover:underline">ShadowNoir</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Layout
