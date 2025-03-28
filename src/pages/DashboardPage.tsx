import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import TimezoneManager from '../components/timezone/TimezoneManager';

interface UserWithMembership {
  id: string;
  fullName: string;
  email: string;
  membershipPlan: string;
  membershipStartDate: string;
  membershipExpiryDate: string | null;
}

const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  
  // Cast user to include membership information
  const userWithMembership = user as UserWithMembership;
  const isPro = userWithMembership?.membershipPlan === 'pro';
  
  // Format date function
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <div>
            <button 
              onClick={logout}
              className="text-gray-600 hover:text-primary transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h2 className="font-semibold mb-2">Welcome back, {user?.fullName}</h2>
          <p className="text-gray-600">
            Use this dashboard to manage your time zone settings and saved configurations.
          </p>
        </div>
        
        {/* Membership Status Card */}
        <div className={`rounded-lg p-4 mb-6 ${isPro ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50 border border-gray-200'}`}>
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center">
                <h3 className="font-semibold text-lg">
                  Membership: {isPro ? 'Pro Plan' : 'Basic Plan'}
                </h3>
                {isPro && (
                  <span className="ml-2 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded">PRO</span>
                )}
              </div>
              <div className="mt-2 text-sm text-gray-600">
                {isPro ? (
                  <>
                    <p>Start Date: {formatDate(userWithMembership?.membershipStartDate)}</p>
                    <p>Expiry Date: {formatDate(userWithMembership?.membershipExpiryDate)}</p>
                  </>
                ) : (
                  <p>You're currently on the Basic plan with limited features.</p>
                )}
              </div>
            </div>
            {!isPro && (
              <button 
                onClick={() => setShowUpgradeModal(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded transition-colors"
              >
                Upgrade to Pro
              </button>
            )}
          </div>
        </div>
        
        {/* Dashboard Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex space-x-8">
            <button
              className={`pb-4 px-1 ${
                activeTab === 'overview'
                  ? 'border-b-2 border-primary font-medium text-primary'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              className={`pb-4 px-1 ${
                activeTab === 'timezones'
                  ? 'border-b-2 border-primary font-medium text-primary'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('timezones')}
            >
              My Time Zones
            </button>
            <button
              className={`pb-4 px-1 ${
                activeTab === 'settings'
                  ? 'border-b-2 border-primary font-medium text-primary'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('settings')}
            >
              Settings
            </button>
          </nav>
        </div>
      </div>
      
      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow-md p-6">
        {activeTab === 'overview' && (
          <div>
            <h3 className="text-xl font-semibold mb-4">Your Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-lg font-medium">Saved Time Zone Sets</div>
                <div className="text-3xl font-bold mt-2">0</div>
                <div className="text-xs text-gray-500 mt-1">
                  {isPro ? 'Unlimited' : 'Limited to 3 sets'} on your plan
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-lg font-medium">Recent Sessions</div>
                <div className="text-3xl font-bold mt-2">0</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-lg font-medium">Active Favorites</div>
                <div className="text-3xl font-bold mt-2">0</div>
              </div>
            </div>
            
            <div className="mt-8">
              <h4 className="font-semibold mb-4">Quick Actions</h4>
              <div className="flex flex-wrap gap-4">
                <button 
                  className="btn btn-primary"
                  onClick={() => setActiveTab('timezones')}
                >
                  New Timezone Set
                </button>
                <button className="btn bg-gray-200 text-gray-800 hover:bg-gray-300">View Tutorial</button>
              </div>
            </div>
            
            {/* Pro Features Highlight for Basic Users */}
            {!isPro && (
              <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">Pro Features Available</h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  <li className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Google Calendar Integration
                  </li>
                  <li className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Unlimited Saved Configurations
                  </li>
                  <li className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Export to PDF, PNG, and CSV
                  </li>
                  <li className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Team Sharing Features
                  </li>
                  <li className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Recurring Meeting Analysis
                  </li>
                  <li className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Priority Support
                  </li>
                </ul>
                <div className="mt-4">
                  <button 
                    onClick={() => setShowUpgradeModal(true)}
                    className="btn btn-primary"
                  >
                    Upgrade to Pro for $5/month
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'timezones' && (
          <div>
            <h3 className="text-xl font-semibold mb-4">My Time Zones</h3>
            <TimezoneManager />
          </div>
        )}
        
        {activeTab === 'settings' && (
          <div>
            <h3 className="text-xl font-semibold mb-4">Settings</h3>
            <div className="space-y-6">
              <div>
                <h4 className="font-medium mb-2">Profile Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Full Name</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      value={user?.fullName}
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email Address</label>
                    <input 
                      type="email" 
                      className="input-field" 
                      value={user?.email}
                      disabled
                    />
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Preferences</h4>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <input type="checkbox" id="pref-1" className="mr-2" />
                    <label htmlFor="pref-1">
                      Use 24-hour format (military time)
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input type="checkbox" id="pref-2" className="mr-2" />
                    <label htmlFor="pref-2">
                      Auto-detect my timezone
                    </label>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Membership</h4>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="font-medium">
                    Current Plan: {isPro ? 'Pro' : 'Basic'}
                  </div>
                  {isPro ? (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600 mb-2">
                        Your Pro plan is active until {formatDate(userWithMembership?.membershipExpiryDate)}.
                      </p>
                      <button className="text-primary text-sm hover:underline">Manage Subscription</button>
                    </div>
                  ) : (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600 mb-2">
                        Upgrade to Pro for unlimited configurations and premium features.
                      </p>
                      <button 
                        onClick={() => setShowUpgradeModal(true)}
                        className="btn btn-sm btn-primary"
                      >
                        Upgrade to Pro
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold">Upgrade to Pro</h3>
              <button 
                onClick={() => setShowUpgradeModal(false)}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <p>
                Upgrade to Pro for just $5/month to unlock premium features:
              </p>
              <ul className="space-y-2">
                <li className="flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Unlimited saved configurations
                </li>
                <li className="flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Google Calendar integration
                </li>
                <li className="flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Export options (PDF, PNG, CSV)
                </li>
                <li className="flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Team sharing capabilities
                </li>
                <li className="flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Priority support
                </li>
              </ul>
            </div>
            <div className="mt-6 flex space-x-3">
              <button 
                onClick={() => setShowUpgradeModal(false)}
                className="flex-1 text-center py-2 bg-gray-200 hover:bg-gray-300 rounded"
              >
                Not Now
              </button>
              <button 
                className="flex-1 text-center py-2 bg-blue-500 hover:bg-blue-600 text-white rounded"
                onClick={() => {
                  // Implement upgrade logic here
                  setShowUpgradeModal(false);
                }}
              >
                Upgrade Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
