import React, { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import HomepageTimeline from '../components/homepage/HomepageTimeline'

const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  
  // Scroll to top when the component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate('/dashboard')
    } else {
      navigate('/login')
    }
  }
  
  return (
    <div className="space-y-16 dark:bg-background-dark">
      {/* Hero section with conceptual timeline visualization */}
      <section 
        className="relative py-20 md:py-28 w-screen -ml-[calc(50vw-50%)] overflow-hidden -mt-8 animate-fade-in bg-gradient-to-b from-background to-card dark:from-background-dark dark:to-card-dark"
      >
        {/* Conceptual timeline elements */}
        <div className="absolute inset-0 overflow-hidden">
          {/* World clock concept with circles */}
          <div className="absolute top-0 left-0 w-full h-full">
            {/* Large clock circles */}
            <div className="absolute left-0 top-0 w-[600px] h-[600px] rounded-full border-[30px] border-primary/10 dark:border-primary-light/10 animate-[spin_240s_linear_infinite]"></div>
            <div className="absolute right-0 bottom-0 w-[500px] h-[500px] rounded-full border-[20px] border-secondary/10 dark:border-secondary-light/10 animate-[spin_180s_linear_infinite_reverse]"></div>
            <div className="absolute right-[20%] top-[10%] w-[300px] h-[300px] rounded-full border-[15px] border-accent/10 dark:border-accent-light/10 animate-[spin_120s_linear_infinite]"></div>
            
            {/* Time zone indicators */}
            <div className="absolute left-[10%] top-[30%] w-[2px] h-[200px] bg-primary/30 dark:bg-primary-light/30 animate-pulse"></div>
            <div className="absolute left-[10%] top-[30%] w-[50px] h-[2px] bg-primary/40 dark:bg-primary-light/40 animate-[width-change_15s_ease-in-out_infinite]"></div>
            <div className="absolute left-[10%] top-[40%] w-[80px] h-[2px] bg-primary/40 dark:bg-primary-light/40 animate-[width-change_12s_ease-in-out_infinite]" style={{ animationDelay: '3s' }}></div>
            <div className="absolute left-[10%] top-[50%] w-[30px] h-[2px] bg-primary/40 dark:bg-primary-light/40 animate-[width-change_10s_ease-in-out_infinite]" style={{ animationDelay: '6s' }}></div>
            
            <div className="absolute right-[25%] top-[40%] w-[2px] h-[150px] bg-secondary/30 dark:bg-secondary-light/30 animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute right-[25%] top-[40%] w-[60px] h-[2px] bg-secondary/40 dark:bg-secondary-light/40 animate-[width-change_14s_ease-in-out_infinite]"></div>
            <div className="absolute right-[25%] top-[50%] w-[40px] h-[2px] bg-secondary/40 dark:bg-secondary-light/40 animate-[width-change_11s_ease-in-out_infinite]" style={{ animationDelay: '4s' }}></div>
            <div className="absolute right-[25%] top-[60%] w-[70px] h-[2px] bg-secondary/40 dark:bg-secondary-light/40 animate-[width-change_13s_ease-in-out_infinite]" style={{ animationDelay: '7s' }}></div>
            
            {/* Horizontal timeline lines */}
            <div className="absolute left-0 right-0 top-[75%] h-[1px] bg-gradient-to-r from-transparent via-primary/30 dark:via-primary-light/30 to-transparent animate-[shimmer_15s_infinite_linear]"></div>
            <div className="absolute left-0 right-0 top-[70%] h-[1px] bg-gradient-to-r from-transparent via-secondary/20 dark:via-secondary-light/20 to-transparent animate-[shimmer_18s_infinite_linear_reverse]"></div>
            <div className="absolute left-0 right-0 top-[80%] h-[1px] bg-gradient-to-r from-transparent via-accent/25 dark:via-accent-light/25 to-transparent animate-[shimmer_12s_infinite_linear]"></div>
            
            {/* Time markers */}
            {Array.from({ length: 12 }).map((_, i) => (
              <div 
                key={`marker-${i}`} 
                className="absolute h-[10px] w-[2px] bg-primary/40 dark:bg-primary-light/40 animate-[height-pulse_4s_ease-in-out_infinite]"
                style={{ 
                  left: `${8 + (i * 7)}%`, 
                  top: '75%',
                  opacity: i % 3 === 0 ? 0.9 : 0.4,
                  animationDelay: `${i * 0.3}s`
                }}
              ></div>
            ))}
            
            {/* Meeting indicators */}
            <div className="absolute left-[20%] top-[75%] w-[100px] h-[10px] -mt-[5px] bg-success/40 dark:bg-success-dark/40 rounded-full animate-[grow_8s_ease-in-out_infinite]"></div>
            <div className="absolute left-[45%] top-[70%] w-[80px] h-[10px] -mt-[5px] bg-primary/40 dark:bg-primary-light/40 rounded-full animate-[grow_10s_ease-in-out_infinite]" style={{ animationDelay: '2s' }}></div>
            <div className="absolute left-[60%] top-[80%] w-[120px] h-[10px] -mt-[5px] bg-secondary/40 dark:bg-secondary-light/40 rounded-full animate-[grow_12s_ease-in-out_infinite]" style={{ animationDelay: '4s' }}></div>
            
            {/* Floating time bubbles */}
            <div className="absolute left-[15%] top-[20%] w-[40px] h-[40px] rounded-full border-2 border-primary/20 dark:border-primary-light/20 animate-float" style={{ animationDelay: '0s' }}></div>
            <div className="absolute left-[70%] top-[15%] w-[30px] h-[30px] rounded-full border-2 border-secondary/20 dark:border-secondary-light/20 animate-float" style={{ animationDelay: '3s' }}></div>
            <div className="absolute left-[40%] top-[25%] w-[25px] h-[25px] rounded-full border-2 border-accent/20 dark:border-accent-light/20 animate-float" style={{ animationDelay: '6s' }}></div>
            
            {/* Connecting dots grid */}
            <div className="absolute inset-0 opacity-5 animate-[pulse_20s_ease-in-out_infinite]">
              <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
            </div>
          </div>
        </div>
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 to-background/30 dark:from-background-dark/80 dark:to-background-dark/30 backdrop-blur-[2px]"></div>
        
        {/* Hero content */}
        <div className="container mx-auto px-4 md:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6 tracking-tight animate-fade-in text-text-primary dark:text-text-primary-dark">
              Meeting Time Zone Visualizer
            </h1>
            <p className="text-xl md:text-2xl text-text-secondary dark:text-text-secondary-dark max-w-2xl mx-auto mb-8 leading-relaxed animate-fade-in" style={{ animationDelay: '0.3s' }}>
              Effortlessly coordinate meetings across multiple time zones with our 
              simple, highly visual interface.
            </p>
            <div className="flex flex-wrap justify-center gap-4 mt-10 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
              <button 
                onClick={handleGetStarted}
                className="px-8 py-3 bg-primary text-white dark:bg-primary-light dark:text-gray-900 font-semibold rounded-card hover:bg-primary/90 dark:hover:bg-primary-light/90 transition-colors duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
              >
                Get Started
              </button>
              {!isAuthenticated && (
                <Link 
                  to="/login" 
                  className="px-8 py-3 bg-transparent border-2 border-primary/50 dark:border-primary-light/50 text-primary dark:text-primary-light font-semibold rounded-card hover:bg-primary/10 dark:hover:bg-primary-light/10 transition-colors duration-200 hover:border-primary dark:hover:border-primary-light transform hover:-translate-y-1 transition-all"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features section with enhanced cards */}
      <section className="container mx-auto px-4 py-8 animate-fade-in dark:bg-background-dark">
        <h2 className="text-3xl font-display font-semibold mb-12 text-center text-text-primary dark:text-text-primary-dark">Key Features</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card hover:shadow-card-hover transition-all duration-300 border border-border/30 dark:border-border-dark/30 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="w-14 h-14 bg-primary/10 dark:bg-primary-light/10 rounded-full flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-primary dark:text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-display font-semibold mb-3 text-text-primary dark:text-text-primary-dark">Time Zone Selection</h3>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              Search and add locations by city name or time zone identifier. Quickly access common business hubs with our intuitive interface.
            </p>
          </div>
          
          <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card hover:shadow-card-hover transition-all duration-300 border border-border/30 dark:border-border-dark/30 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <div className="w-14 h-14 bg-secondary/10 dark:bg-secondary-light/10 rounded-full flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-secondary dark:text-secondary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-xl font-display font-semibold mb-3 text-text-primary dark:text-text-primary-dark">Visual Timeline</h3>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              See a clear horizontal timeline showing 24 hours for each selected time zone with working hours highlighted and day/night visualization.
            </p>
          </div>
          
          <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card hover:shadow-card-hover transition-all duration-300 border border-border/30 dark:border-border-dark/30 animate-fade-in" style={{ animationDelay: '0.5s' }}>
            <div className="w-14 h-14 bg-accent/10 dark:bg-accent-light/10 rounded-full flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-accent dark:text-accent-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-display font-semibold mb-3 text-text-primary dark:text-text-primary-dark">Optimal Meeting Times</h3>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              Automatically find and suggest the best meeting times when everyone is within their working hours, maximizing team productivity.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="container mx-auto px-4 py-16 animate-fade-in dark:bg-background-dark">
        <h2 className="text-3xl font-display font-semibold mb-4 text-center text-text-primary dark:text-text-primary-dark">Simple, Transparent Pricing</h2>
        <p className="text-text-secondary dark:text-text-secondary-dark text-center max-w-2xl mx-auto mb-12">Choose the plan that's right for you and start optimizing your global meeting coordination today.</p>
        
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Basic Plan */}
          <div className="bg-card dark:bg-card-dark rounded-card border border-border/30 dark:border-border-dark/30 shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="p-6 border-b border-border/30 dark:border-border-dark/30">
              <h3 className="text-2xl font-display font-semibold text-text-primary dark:text-text-primary-dark">Basic</h3>
              <div className="mt-4 flex items-baseline">
                <span className="text-4xl font-display font-bold text-text-primary dark:text-text-primary-dark">$0</span>
                <span className="ml-2 text-text-secondary dark:text-text-secondary-dark">/month</span>
              </div>
              <p className="mt-2 text-text-secondary dark:text-text-secondary-dark">Perfect for individual users and small teams</p>
            </div>
            <div className="p-6">
              <ul className="space-y-4">
                <li className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mt-0.5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-text-primary dark:text-text-primary-dark">Up to 5 timezones</span>
                </li>
                <li className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mt-0.5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-text-primary dark:text-text-primary-dark">Basic timezone visualization</span>
                </li>
                <li className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mt-0.5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-text-primary dark:text-text-primary-dark">Single saved configuration</span>
                </li>
                <li className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mt-0.5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-text-primary dark:text-text-primary-dark">Basic meeting scheduling</span>
                </li>
                <li className="flex items-start opacity-50">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-text-secondary dark:text-text-secondary-dark mt-0.5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="text-text-secondary dark:text-text-secondary-dark">Team collaboration features</span>
                </li>
              </ul>
              <div className="mt-8">
                <button
                  onClick={handleGetStarted}
                  className="w-full py-3 px-4 bg-primary/10 hover:bg-primary/20 dark:bg-primary-light/10 dark:hover:bg-primary-light/20 text-primary dark:text-primary-light font-medium rounded-md transition-colors duration-200 border border-primary/20 dark:border-primary-light/20"
                >
                  Get Started
                </button>
              </div>
            </div>
          </div>
          
          {/* Pro Plan */}
          <div className="bg-card dark:bg-card-dark rounded-card border-2 border-primary dark:border-primary-light shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden relative animate-fade-in" style={{ animationDelay: '0.3s' }}>
            {/* Popular badge */}
            <div className="absolute -top-1 -right-1 overflow-hidden w-28 h-28 z-10">
              <div className="bg-primary dark:bg-primary-light text-white font-medium text-sm py-1 text-center transform rotate-45 absolute top-5 right-[-35px] w-[170px] shadow-md uppercase tracking-wider">
                Popular
              </div>
            </div>
            
            <div className="p-6 border-b border-border/30 dark:border-border-dark/30">
              <h3 className="text-2xl font-display font-semibold text-text-primary dark:text-text-primary-dark">Pro</h3>
              <div className="mt-4 flex items-baseline">
                <span className="text-4xl font-display font-bold text-primary dark:text-primary-light">$5</span>
                <span className="ml-2 text-text-secondary dark:text-text-secondary-dark">/month</span>
              </div>
              <p className="mt-2 text-text-secondary dark:text-text-secondary-dark">Enhanced features for teams and power users</p>
            </div>
            <div className="p-6">
              <ul className="space-y-4">
                <li className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mt-0.5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-text-primary dark:text-text-primary-dark">Unlimited timezones</span>
                </li>
                <li className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mt-0.5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-text-primary dark:text-text-primary-dark">Advanced timezone visualization</span>
                </li>
                <li className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mt-0.5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-text-primary dark:text-text-primary-dark">Unlimited saved configurations</span>
                </li>
                <li className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mt-0.5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-text-primary dark:text-text-primary-dark">Advanced meeting scheduling</span>
                </li>
                <li className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mt-0.5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-text-primary dark:text-text-primary-dark">Team collaboration features</span>
                </li>
              </ul>
              <div className="mt-8">
                <button
                  onClick={handleGetStarted}
                  className="w-full py-3 px-4 bg-primary hover:bg-primary/90 dark:bg-primary-light dark:hover:bg-primary-light/90 text-white font-medium rounded-md transition-colors duration-200"
                >
                  Upgrade to Pro
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sample visualization - enhanced */}
      {!isAuthenticated && (
        <section className="container mx-auto px-4 py-16 animate-fade-in dark:bg-background-dark">
          <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card border border-border/30 dark:border-border-dark/30">
            <h2 className="text-2xl font-display font-semibold mb-6 text-text-primary dark:text-text-primary-dark">Interactive Time Zone Visualization</h2>
            <div className="p-6 border border-border dark:border-border-dark rounded-card bg-background dark:bg-background-dark animate-fade-in overflow-hidden" style={{ animationDelay: '0.2s' }}>
              <div className="relative">
                {/* Interactive timezone timeline */}
                <HomepageTimeline />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Animated Timeline for logged-in users */}
      {isAuthenticated && (
        <section className="container mx-auto px-4 py-16 animate-fade-in dark:bg-background-dark">
          <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card border border-border/30 dark:border-border-dark/30">
            <h2 className="text-2xl font-display font-semibold mb-6 text-text-primary dark:text-text-primary-dark">Your Dashboard Timeline</h2>
            <div className="p-6 border border-border dark:border-border-dark rounded-card bg-background dark:bg-background-dark animate-fade-in overflow-hidden" style={{ animationDelay: '0.2s' }}>
              <div className="relative h-[300px]">
                {/* Animated dashboard preview timeline */}
                <div className="absolute inset-0 overflow-hidden">
                  {/* Timeline grid background */}
                  <div className="absolute inset-0" style={{ 
                    backgroundImage: 'linear-gradient(to right, rgba(var(--border-rgb), 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(var(--border-rgb), 0.1) 1px, transparent 1px)', 
                    backgroundSize: '40px 40px' 
                  }}></div>
                  
                  {/* Hours markers */}
                  <div className="absolute top-0 left-0 w-full h-[40px] flex">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={`hour-${i}`} className="flex-1 border-r border-border/20 dark:border-border-dark/20 flex items-center justify-center">
                        <span className="text-xs text-text-secondary/70 dark:text-text-secondary-dark/70">{(i * 2).toString().padStart(2, '0')}:00</span>
                      </div>
                    ))}
                  </div>
                  
                  {/* Timezones */}
                  <div className="absolute top-[40px] left-0 w-full h-[calc(100%-40px)]">
                    {/* Timezone 1 */}
                    <div className="relative h-[50px] pl-[100px] border-b border-border/20 dark:border-border-dark/20">
                      <div className="absolute left-0 top-0 h-full w-[100px] flex items-center px-3 text-sm text-text-primary dark:text-text-primary-dark font-medium">New York</div>
                      {/* Working hours highlight */}
                      <div className="absolute left-[100px] top-0 h-full w-[40%] bg-warning/10 dark:bg-warning-dark/10 border-x border-warning/30 dark:border-warning-dark/30"></div>
                      {/* Meeting bubble */}
                      <div className="absolute left-[30%] top-[10px] h-[30px] w-[14%] bg-primary/40 dark:bg-primary-light/40 rounded-full animate-[grow_8s_ease-in-out_infinite]"></div>
                    </div>
                    
                    {/* Timezone 2 */}
                    <div className="relative h-[50px] pl-[100px] border-b border-border/20 dark:border-border-dark/20">
                      <div className="absolute left-0 top-0 h-full w-[100px] flex items-center px-3 text-sm text-text-primary dark:text-text-primary-dark font-medium">London</div>
                      {/* Working hours highlight */}
                      <div className="absolute left-[calc(100px+20%)] top-0 h-full w-[40%] bg-warning/10 dark:bg-warning-dark/10 border-x border-warning/30 dark:border-warning-dark/30"></div>
                      {/* Meeting bubble */}
                      <div className="absolute left-[45%] top-[10px] h-[30px] w-[10%] bg-secondary/40 dark:bg-secondary-light/40 rounded-full animate-[grow_10s_ease-in-out_infinite] animate-delay-2"></div>
                    </div>
                    
                    {/* Timezone 3 */}
                    <div className="relative h-[50px] pl-[100px] border-b border-border/20 dark:border-border-dark/20">
                      <div className="absolute left-0 top-0 h-full w-[100px] flex items-center px-3 text-sm text-text-primary dark:text-text-primary-dark font-medium">Tokyo</div>
                      {/* Working hours highlight */}
                      <div className="absolute left-[calc(100px+60%)] top-0 h-full w-[40%] bg-warning/10 dark:bg-warning-dark/10 border-x border-warning/30 dark:border-warning-dark/30"></div>
                      {/* Meeting bubble */}
                      <div className="absolute left-[70%] top-[10px] h-[30px] w-[12%] bg-accent/40 dark:bg-accent-light/40 rounded-full animate-[grow_9s_ease-in-out_infinite] animate-delay-4"></div>
                    </div>
                    
                    {/* Moving timeline indicator */}
                    <div className="absolute top-0 h-full w-[2px] bg-primary dark:bg-primary-light animate-[shimmer_20s_linear_infinite]" style={{ left: 'calc(100px + 30%)' }}></div>
                    
                    {/* Overlap indicator */}
                    <div className="absolute bottom-[-30px] left-[100px] h-[20px] w-full">
                      <div className="absolute left-[40%] w-[10%] h-full bg-success/20 dark:bg-success-dark/20 border-x border-dashed border-success/40 dark:border-success-dark/40 rounded-sm"></div>
                    </div>
                  </div>
                  
                  {/* Floating elements */}
                  <div className="absolute right-[10%] top-[20%] w-[30px] h-[30px] rounded-full border-2 border-primary/20 dark:border-primary-light/20 animate-float"></div>
                  <div className="absolute left-[15%] bottom-[15%] w-[24px] h-[24px] rounded-full border-2 border-secondary/20 dark:border-secondary-light/20 animate-float" style={{ animationDelay: '2s' }}></div>
                  <div className="absolute left-[70%] top-[30%] w-[20px] h-[20px] rounded-full border-2 border-accent/20 dark:border-accent-light/20 animate-float" style={{ animationDelay: '4s' }}></div>
                </div>
                
                {/* Button overlay */}
                <div className="absolute bottom-4 right-4">
                  <Link to="/dashboard" className="flex items-center space-x-2 bg-primary dark:bg-primary-light text-white dark:text-gray-900 px-4 py-2 rounded-md shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all">
                    <span>Open My Dashboard</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </Link>
                </div>
              </div>
              
              <div className="mt-6 text-center text-text-secondary dark:text-text-secondary-dark">
                <p>Continue working on your timeline in the dashboard. <Link to="/dashboard" className="text-primary dark:text-primary-light hover:underline">Access now →</Link></p>
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* CTA section - enhanced */}
      <section className="container mx-auto px-4 py-16 mb-8 animate-fade-in dark:bg-background-dark">
        <div className="bg-gradient-to-r from-primary to-accent dark:from-primary-light dark:to-accent-light text-white p-12 rounded-card text-center relative overflow-hidden animate-fade-in hover:shadow-xl transition-shadow duration-300">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full translate-x-1/2 -translate-y-1/2 animate-pulse" style={{ animationDuration: '4s' }}></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white opacity-10 rounded-full -translate-x-1/2 translate-y-1/2 animate-pulse" style={{ animationDuration: '6s', animationDelay: '2s' }}></div>
          
          {/* Content */}
          <div className="relative z-10 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <h2 className="text-2xl md:text-3xl font-display font-semibold mb-4">Ready to simplify your global meeting coordination?</h2>
            <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">Sign up today and start optimizing your international meeting schedule. No credit card required.</p>
            <button
              onClick={handleGetStarted}
              className="px-8 py-3 bg-white text-primary dark:text-primary-light font-semibold rounded-card hover:bg-white/90 transition-colors duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
            </button>
          </div>
        </div>
      </section>
      
      {/* Testimonials section - new */}
      <section className="container mx-auto px-4 py-16 animate-fade-in dark:bg-background-dark">
        <h2 className="text-3xl font-display font-semibold mb-12 text-center text-text-primary dark:text-text-primary-dark">What Our Users Say</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              name: "Sarah Johnson",
              role: "Project Manager",
              company: "Global Tech Solutions",
              text: "This tool has been a game-changer for our distributed team. We've reduced meeting scheduling errors by 90%."
            },
            {
              name: "Michael Chen",
              role: "Engineering Lead",
              company: "Innovate Systems",
              text: "The visual timeline makes it immediately clear when we can collaborate. We no longer accidentally schedule meetings at 3 AM for team members."
            },
            {
              name: "Jessica Williams",
              role: "Operations Director",
              company: "Worldwide Logistics",
              text: "With teams in 6 countries, this tool has become essential for our daily operations. The optimal meeting time feature saves us hours of planning."
            }
          ].map((testimonial, index) => (
            <div key={index} className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card border border-border/30 dark:border-border-dark/30 animate-fade-in hover:shadow-card-hover transition-all duration-300 transform hover:-translate-y-1" style={{ animationDelay: `${0.2 * (index + 1)}s` }}>
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-secondary/20 dark:bg-secondary-light/20 rounded-full flex items-center justify-center text-secondary dark:text-secondary-light font-medium text-xl">
                  {testimonial.name.charAt(0)}
                </div>
                <div className="ml-4">
                  <h3 className="font-medium text-text-primary dark:text-text-primary-dark">{testimonial.name}</h3>
                  <p className="text-sm text-text-secondary dark:text-text-secondary-dark">{testimonial.role}, {testimonial.company}</p>
                </div>
              </div>
              <p className="text-text-secondary dark:text-text-secondary-dark italic">{testimonial.text}</p>
              <div className="mt-4 flex text-accent dark:text-accent-light">
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg key={star} xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default HomePage
