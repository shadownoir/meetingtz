import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  
  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate('/dashboard')
    } else {
      navigate('/login')
    }
  }
  
  return (
    <div className="space-y-12">
      {/* Hero section */}
      <section className="py-12 text-center">
        <h1 className="text-4xl font-bold mb-4">Meeting Time Zone Visualizer</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Effortlessly coordinate meetings across multiple time zones with our 
          simple, highly visual interface.
        </p>
        <div className="mt-8">
          <button 
            onClick={handleGetStarted} 
            className="btn btn-primary mr-4"
          >
            Get Started
          </button>
          {!isAuthenticated && (
            <Link to="/login" className="btn bg-gray-200 text-gray-800 hover:bg-gray-300">Login</Link>
          )}
        </div>
      </section>

      {/* Features section */}
      <section className="grid md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold mb-2">Time Zone Selection</h3>
          <p className="text-gray-600">
            Search and add locations by city name or time zone identifier. Quickly access common business hubs.
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold mb-2">Visual Timeline</h3>
          <p className="text-gray-600">
            See a clear horizontal timeline showing 24 hours for each selected time zone with working hours highlighted.
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold mb-2">Optimal Meeting Times</h3>
          <p className="text-gray-600">
            Automatically find and suggest the best meeting times when everyone is within their working hours.
          </p>
        </div>
      </section>

      {/* Sample visualization */}
      <section className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4">Sample Visualization</h2>
        <div className="p-4 border border-gray-200 rounded-lg h-56 flex items-center justify-center bg-gray-50">
          <p className="text-gray-500 text-center">
            Interactive time zone visualization will be displayed here.<br />
            <span className="text-sm">(UI implementation coming soon)</span>
          </p>
        </div>
      </section>

      {/* CTA section */}
      <section className="bg-primary text-white p-8 rounded-lg text-center">
        <h2 className="text-2xl font-semibold mb-2">Ready to simplify your global meeting coordination?</h2>
        <p className="mb-6">Sign up today and start optimizing your international meeting schedule.</p>
        <button
          onClick={handleGetStarted}
          className="btn bg-white text-primary hover:bg-gray-100"
        >
          {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
        </button>
      </section>
    </div>
  )
}

export default HomePage
