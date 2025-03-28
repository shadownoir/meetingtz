import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import TimezoneManager from '../components/timezone/TimezoneManager';
import UserSettings from '../components/settings/UserSettings';
import FavoriteTimezones from '../components/timezone/FavoriteTimezones';
import { dashboardApi, DashboardStats } from '../services/api';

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
  const { settings, isDarkMode } = useSettings();
  const [activeTab, setActiveTab] = useState('overview');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Cast user to include membership information
  const userWithMembership = user as UserWithMembership;
  const isPro = userWithMembership?.membershipPlan === 'pro';
  
  // Format date function
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString();
  };

  // Handle hash changes for navigation
  useEffect(() => {
    // Check if there's a hash in the URL when component mounts
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1); // Remove the '#' character
      if (hash === 'timezones' || hash === 'favorites' || hash === 'overview' || hash === 'settings') {
        setActiveTab(hash);
      }
    };

    // Set initial tab based on hash if present
    handleHashChange();

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    
    // Clean up event listener
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // Change the hash when tab changes
  const changeTab = (tab: string) => {
    setActiveTab(tab);
    window.location.hash = tab;
  };

  // Fetch dashboard statistics from the backend
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setIsLoading(true);
        // Fetch real data from the backend API
        const response = await dashboardApi.getStats();
        setDashboardStats(response);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching dashboard statistics:', error);
        setIsLoading(false);
      }
    };
    
    // Fetch data when component mounts or when switching to overview tab
    if (activeTab === 'overview') {
      fetchDashboardStats();
    }
  }, [activeTab]); // Re-run when activeTab changes

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="bg-card dark:bg-card-dark rounded-lg shadow-md p-6 mb-6 border border-border/30 dark:border-border-dark">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">Dashboard</h1>
          <div>
            <button 
              onClick={logout}
              className="text-text-secondary dark:text-text-secondary-dark hover:text-primary transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
        
        <div className="bg-background/50 dark:bg-background-dark/50 rounded-lg p-4 mb-6 border border-border/20 dark:border-border-dark/20">
          <h2 className="font-semibold mb-2 text-text-primary dark:text-text-primary-dark">Welcome back, {user?.fullName}</h2>
          <p className="text-text-secondary dark:text-text-secondary-dark">
            Use this dashboard to manage your time zone settings and saved configurations.
          </p>
        </div>
        
        {/* Membership status */}
        <div className="mb-6 bg-background/80 dark:bg-background-dark/30 border border-border/30 dark:border-border-dark/30 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <div>
              <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark flex items-center">
                Membership: 
                <span className={`ml-2 ${isPro ? 'text-primary dark:text-primary-light' : 'text-text-secondary dark:text-text-secondary-dark'}`}>
                  {isPro ? 'Pro Plan' : 'Basic Plan'}
                </span>
                {isPro && (
                  <span className="ml-2 bg-primary/10 dark:bg-primary-light/20 text-primary dark:text-primary-light text-xs px-2 py-0.5 rounded">
                    PRO
                  </span>
                )}
              </h3>
              <p className="text-sm text-text-secondary dark:text-text-secondary-dark mt-1">
                {isPro 
                  ? `Your subscription renews on ${formatDate(userWithMembership.membershipExpiryDate)}`
                  : 'You\'re currently on the Basic plan with limited features.'}
              </p>
            </div>
            
            {!isPro && (
              <button
                className="mt-3 sm:mt-0 bg-primary dark:bg-primary-light hover:bg-primary/90 dark:hover:bg-primary-light/90 text-white rounded px-4 py-2 text-sm transition-colors"
                onClick={() => setShowUpgradeModal(true)}
              >
                Upgrade to Pro
              </button>
            )}
          </div>
        </div>
        
        {/* Dashboard Tabs */}
        <div className="mb-6 border-b border-border dark:border-border-dark">
          <nav className="flex space-x-8">
            <button
              onClick={() => changeTab('overview')}
              className={`py-4 px-1 inline-flex items-center border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-primary text-primary dark:text-primary-light'
                  : 'border-transparent text-text-secondary dark:text-text-secondary-dark hover:text-text-primary dark:hover:text-text-primary-dark hover:border-border dark:hover:border-border-dark'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => changeTab('favorites')}
              className={`py-4 px-1 inline-flex items-center border-b-2 font-medium text-sm ${
                activeTab === 'favorites'
                  ? 'border-primary text-primary dark:text-primary-light'
                  : 'border-transparent text-text-secondary dark:text-text-secondary-dark hover:text-text-primary dark:hover:text-text-primary-dark hover:border-border dark:hover:border-border-dark'
              }`}
            >
              Favorites
            </button>
            <button
              onClick={() => changeTab('timezones')}
              className={`py-4 px-1 inline-flex items-center border-b-2 font-medium text-sm ${
                activeTab === 'timezones'
                  ? 'border-primary text-primary dark:text-primary-light'
                  : 'border-transparent text-text-secondary dark:text-text-secondary-dark hover:text-text-primary dark:hover:text-text-primary-dark hover:border-border dark:hover:border-border-dark'
              }`}
            >
              Timezones
            </button>
            <button
              onClick={() => changeTab('settings')}
              className={`py-4 px-1 inline-flex items-center border-b-2 font-medium text-sm ${
                activeTab === 'settings'
                  ? 'border-primary text-primary dark:text-primary-light'
                  : 'border-transparent text-text-secondary dark:text-text-secondary-dark hover:text-text-primary dark:hover:text-text-primary-dark hover:border-border dark:hover:border-border-dark'
              }`}
            >
              Settings
            </button>
          </nav>
        </div>
      </div>
      
      {/* Tab Content */}
      <div className="bg-white dark:bg-background-dark rounded-lg shadow-md p-6 border border-border/30 dark:border-border-dark">
        {activeTab === 'overview' && (
          <div>
            <h3 className="text-xl font-semibold mb-4 text-text-primary dark:text-text-primary-dark">Your Overview</h3>
            
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-background/80 dark:bg-background-dark/50 p-4 rounded-lg border border-border/20 dark:border-border-dark/20 animate-pulse">
                    <div className="h-5 bg-border/50 dark:bg-border-dark/50 rounded w-2/3 mb-2"></div>
                    <div className="h-8 bg-border/50 dark:bg-border-dark/50 rounded w-1/4 mt-2"></div>
                    <div className="h-4 bg-border/50 dark:bg-border-dark/50 rounded w-3/4 mt-2"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-background/80 dark:bg-background-dark/50 p-4 rounded-lg border border-border/20 dark:border-border-dark/20">
                  <div className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Saved Time Zone Sets</div>
                  <div className="text-3xl font-bold mt-2 text-text-primary dark:text-text-primary-dark">
                    {dashboardStats?.savedTimezoneSetCount || 0}
                  </div>
                  <div className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1">
                    {isPro ? 'Unlimited' : 'Limited to 3 sets'} on your plan
                  </div>
                </div>
                <div className="bg-background/80 dark:bg-background-dark/50 p-4 rounded-lg border border-border/20 dark:border-border-dark/20">
                  <div className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Recent Sessions</div>
                  <div className="text-3xl font-bold mt-2 text-text-primary dark:text-text-primary-dark">
                    {dashboardStats?.recentSessionsCount || 0}
                  </div>
                  <div className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1">
                    Last active: {dashboardStats?.lastActiveDate ? new Date(dashboardStats.lastActiveDate).toLocaleDateString() : 'Today'}
                  </div>
                </div>
                <div className="bg-background/80 dark:bg-background-dark/50 p-4 rounded-lg border border-border/20 dark:border-border-dark/20">
                  <div className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Active Favorites</div>
                  <div className="text-3xl font-bold mt-2 text-text-primary dark:text-text-primary-dark">
                    {dashboardStats?.activeFavoritesCount || 0}
                  </div>
                  <div className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1">
                    {isPro ? 'Unlimited favorites' : 'Pro users can save unlimited favorites'}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8">
              <h4 className="font-semibold mb-4 text-text-primary dark:text-text-primary-dark">Quick Actions</h4>
              <div className="flex flex-wrap gap-4">
                <button 
                  className="px-4 py-2 bg-primary dark:bg-primary-light hover:bg-primary/90 dark:hover:bg-primary-light/90 rounded text-white transition-colors duration-150"
                  onClick={() => changeTab('timezones')}
                >
                  New Timezone Set
                </button>
                <button className="px-4 py-2 bg-background/80 dark:bg-background-dark/50 text-text-primary dark:text-text-primary-dark hover:bg-background dark:hover:bg-background-dark border border-border/30 dark:border-border-dark/30 rounded transition-colors duration-150">
                  View Tutorial
                </button>
              </div>
            </div>
            
            {/* Pro features promo for basic users */}
            {!isPro && (
              <div className="mt-8 bg-primary/5 dark:bg-primary-light/10 border border-primary/20 dark:border-primary-light/20 rounded-lg p-4">
                <h4 className="font-semibold text-primary dark:text-primary-light mb-2">Pro Features Available</h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  <li className="flex items-center text-text-primary dark:text-text-primary-dark">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary dark:text-primary-light mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Google Calendar Integration
                  </li>
                  <li className="flex items-center text-text-primary dark:text-text-primary-dark">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary dark:text-primary-light mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Unlimited Saved Configurations
                  </li>
                  <li className="flex items-center text-text-primary dark:text-text-primary-dark">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary dark:text-primary-light mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Export to PDF, PNG, and CSV
                  </li>
                  <li className="flex items-center text-text-primary dark:text-text-primary-dark">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary dark:text-primary-light mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Team Sharing Features
                  </li>
                  <li className="flex items-center text-text-primary dark:text-text-primary-dark">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary dark:text-primary-light mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Recurring Meeting Analysis
                  </li>
                  <li className="flex items-center text-text-primary dark:text-text-primary-dark">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary dark:text-primary-light mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Priority Support
                  </li>
                </ul>
                <div className="mt-4">
                  <button 
                    className="bg-primary dark:bg-primary-light hover:bg-primary/90 dark:hover:bg-primary-light/90 text-white px-4 py-2 rounded transition-colors"
                    onClick={() => setShowUpgradeModal(true)}
                  >
                    Upgrade Now
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'favorites' && (
          <FavoriteTimezones />
        )}
        
        {activeTab === 'timezones' && (
          <TimezoneManager />
        )}
        
        {activeTab === 'settings' && (
          <UserSettings />
        )}
      </div>
      
      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-card-dark rounded-lg shadow-xl p-6 max-w-md w-full border border-border/30 dark:border-border-dark">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold text-text-primary dark:text-text-primary-dark">Upgrade to Pro</h3>
              <button 
                onClick={() => setShowUpgradeModal(false)}
                className="text-text-secondary hover:text-text-primary dark:text-text-secondary-dark dark:hover:text-text-primary-dark"
                aria-label="Close modal"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="mb-6">
              <p className="text-text-secondary dark:text-text-secondary-dark mb-4">
                Upgrade to our Pro plan for advanced features and no limitations.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center text-text-primary dark:text-text-primary-dark">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Unlimited saved configurations
                </li>
                <li className="flex items-center text-text-primary dark:text-text-primary-dark">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Google Calendar integration
                </li>
                <li className="flex items-center text-text-primary dark:text-text-primary-dark">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Export options (PDF, PNG, CSV)
                </li>
                <li className="flex items-center text-text-primary dark:text-text-primary-dark">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Team sharing capabilities
                </li>
                <li className="flex items-center text-text-primary dark:text-text-primary-dark">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Priority support
                </li>
              </ul>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={() => setShowUpgradeModal(false)}
                className="flex-1 text-center py-2 bg-background dark:bg-background-dark/70 text-text-primary dark:text-text-primary-dark border border-border/30 dark:border-border-dark/30 hover:bg-background/70 dark:hover:bg-background-dark/90 rounded transition-colors"
              >
                Not Now
              </button>
              <button 
                className="flex-1 text-center py-2 bg-primary dark:bg-primary-light hover:bg-primary/90 dark:hover:bg-primary-light/90 text-white rounded transition-colors"
                onClick={() => {
                  // Implement upgrade logic here
                  setShowUpgradeModal(false);
                }}
              >
                Upgrade for $9.99/month
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
