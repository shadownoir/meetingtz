import React, { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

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
      {/* Hero section with background image */}
      <section 
        className="relative py-20 md:py-28 w-screen -ml-[calc(50vw-50%)] text-white overflow-hidden -mt-8 animate-fade-in dark:text-text-primary-dark"
        style={{
          background: 'rgba(0, 0, 0, 0.4)',
          backgroundImage: `
            radial-gradient(rgba(0, 0, 0, 0.2) 1px, transparent 2px), 
            url("https://images.unsplash.com/photo-1583508915901-b5f84c1dcde1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80")
          `,
          backgroundSize: '15px 15px, cover',
          backgroundPosition: 'center',
          backgroundBlendMode: 'normal, overlay',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary/70 to-secondary/70 mix-blend-multiply dark:from-primary-light/70 dark:to-secondary-light/70"></div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 left-10 w-64 h-64 bg-accent opacity-10 rounded-full blur-3xl animate-pulse dark:bg-accent-light opacity-10"></div>
          <div className="absolute bottom-10 right-10 w-80 h-80 bg-secondary opacity-10 rounded-full blur-3xl animate-pulse dark:bg-secondary-light opacity-10" style={{ animationDelay: '1s' }}></div>
        </div>
        
        {/* Hero content */}
        <div className="container mx-auto px-4 md:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6 tracking-tight animate-fade-in dark:text-text-primary-dark">
              Meeting Time Zone Visualizer
            </h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto mb-8 leading-relaxed animate-fade-in dark:text-text-secondary-dark" style={{ animationDelay: '0.3s' }}>
              Effortlessly coordinate meetings across multiple time zones with our 
              simple, highly visual interface.
            </p>
            <div className="flex flex-wrap justify-center gap-4 mt-10 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
              <button 
                onClick={handleGetStarted}
                className="px-8 py-3 bg-white text-primary dark:text-primary-light font-semibold rounded-card hover:bg-white/90 transition-colors duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
              >
                Get Started
              </button>
              {!isAuthenticated && (
                <Link 
                  to="/login" 
                  className="px-8 py-3 bg-transparent border-2 border-white/80 dark:border-white/20 text-white dark:text-white font-semibold rounded-card hover:bg-white/10 dark:hover:bg-white/5 transition-colors duration-200 hover:border-white dark:hover:border-white transform hover:-translate-y-1 transition-all"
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

      {/* Sample visualization - enhanced */}
      <section className="container mx-auto px-4 py-16 animate-fade-in dark:bg-background-dark">
        <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card border border-border/30 dark:border-border-dark/30">
          <h2 className="text-2xl font-display font-semibold mb-6 text-text-primary dark:text-text-primary-dark">Intuitive Time Zone Visualization</h2>
          <div className="p-6 border border-border dark:border-border-dark rounded-card bg-background dark:bg-background-dark animate-fade-in overflow-hidden" style={{ animationDelay: '0.2s' }}>
            <div className="relative">
              {/* Sample visualization with improved design */}
              <div className="space-y-4">
                {/* Timeline header */}
                <div className="flex">
                  <div className="w-32"></div>
                  <div className="flex-1 flex text-xs text-text-secondary dark:text-text-secondary-dark">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={`am-${i}`} className="flex-1 text-center">{i === 0 ? '12am' : `${i}am`}</div>
                    ))}
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={`pm-${i}`} className="flex-1 text-center">{i === 0 ? '12pm' : `${i}pm`}</div>
                    ))}
                  </div>
                </div>
                
                {/* Sample timezones */}
                {['San Francisco', 'New York', 'London', 'Tokyo'].map((city, index) => (
                  <div key={city} className="flex items-center">
                    <div className="w-32 pr-4">
                      <div className="font-medium text-text-primary dark:text-text-primary-dark">{city}</div>
                      <div className="text-xs text-text-secondary dark:text-text-secondary-dark">GMT{index === 0 ? '-8' : index === 1 ? '-5' : index === 2 ? '+0' : '+9'}</div>
                    </div>
                    <div className="flex-1 h-10 bg-background dark:bg-background-dark rounded-md relative overflow-hidden">
                      {/* Working hours */}
                      <div 
                        className="absolute h-full rounded-md bg-working-hours dark:bg-working-hours-dark"
                        style={{ 
                          left: `${(9 + (index * 3)) % 24 * 4.16}%`, 
                          width: '33.3%',
                          opacity: 0.8
                        }}
                      ></div>
                      
                      {/* Current time indicator */}
                      <div 
                        className="absolute h-full w-px bg-current-time dark:bg-current-time-dark z-10"
                        style={{ 
                          left: `${Math.min((14 + (index * 3)) % 24 * 4.16, 99.8)}%` 
                        }}
                      >
                        <div className="w-2 h-2 rounded-full bg-current-time dark:bg-current-time-dark -ml-1 mt-1"></div>
                      </div>
                      
                      {/* Hour grid lines */}
                      {Array.from({ length: 24 }).map((_, hour) => (
                        <div
                          key={hour}
                          className="absolute h-full w-px bg-border/50 dark:bg-border-dark/50"
                          style={{ 
                            left: `${Math.min(hour * 4.16, 99.9)}%` 
                          }}
                        ></div>
                      ))}
                    </div>
                  </div>
                ))}
                
                {/* Optimal meeting times */}
                <div className="mt-4 p-4 bg-success/5 dark:bg-success-dark/10 border border-success/20 dark:border-success-dark/20 rounded-card animate-fade-in" style={{ animationDelay: '0.4s' }}>
                  <h3 className="text-sm font-medium text-text-primary dark:text-text-primary-dark mb-2">Optimal Meeting Times</h3>
                  <div className="flex items-center text-sm text-success dark:text-success-dark space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>16:00 - 18:00 UTC (60 minutes overlap)</span>
                  </div>
                </div>
              </div>
              
              {/* Overlay with "coming soon" message */}
              <div className="absolute inset-0 bg-card/80 dark:bg-card-dark/80 backdrop-blur-sm flex items-center justify-center animate-fade-in" style={{ animationDelay: '0.6s' }}>
                <div className="text-center">
                  <p className="text-text-primary dark:text-text-primary-dark text-lg font-medium mb-2">Visualization Preview</p>
                  <p className="text-text-secondary dark:text-text-secondary-dark text-sm">
                    Interactive time zone visualization will be displayed here.<br />
                    <span className="text-xs">Try it yourself after signing up!</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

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
