import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardApi, DashboardStats } from '../services/api';
import UpgradeModal from '../components/shared/UpgradeModal';

interface UserWithMembership {
  id: string;
  fullName: string;
  email: string;
  membershipPlan: string;
  membershipStartDate: string;
  membershipExpiryDate: string | null;
}

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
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

  // Handle hash changes for navigation - removed since we only have one tab now
  useEffect(() => {
    // Scroll to top when the component mounts
    window.scrollTo(0, 0);
  }, []);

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
    
    // Fetch data when component mounts
    fetchDashboardStats();
  }, []); // No longer dependent on activeTab

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Page header with background and membership info */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white p-12 rounded-lg mb-8 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-white opacity-10 rounded-full"></div>
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-accent opacity-10 rounded-full"></div>
        
        {/* Header content */}
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">Dashboard</h1>
            <p className="text-white/90 max-w-3xl mb-4 md:mb-0">
              View your account activity, statistics, and manage your subscription.
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-lg py-3 px-4 border border-white/20 w-full md:w-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div>
                <h3 className="text-lg font-semibold text-white flex items-center">
                  Membership: 
                  <span className={`ml-2 ${isPro ? 'text-yellow-300' : 'text-white/80'}`}>
                    {isPro ? 'Pro Plan' : 'Basic Plan'}
                  </span>
                  {isPro && (
                    <span className="ml-2 bg-yellow-400/20 text-yellow-300 text-xs px-2 py-0.5 rounded">
                      PRO
                    </span>
                  )}
                </h3>
                <p className="text-sm text-white/80 mt-1">
                  {isPro 
                    ? `Your subscription renews on ${formatDate(userWithMembership.membershipExpiryDate)}`
                    : 'You\'re currently on the Basic plan with limited features.'}
                </p>
              </div>
              
              {!isPro && (
                <button
                  className="bg-white/20 hover:bg-white/30 text-white rounded-md px-4 py-2 text-sm transition-colors"
                  onClick={() => setShowUpgradeModal(true)}
                >
                  Upgrade to Pro
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="bg-card dark:bg-card-dark rounded-lg shadow-md p-6 border border-border/30 dark:border-border-dark">
        <div>
          <h3 className="text-xl font-semibold mb-4 text-text-primary dark:text-text-primary-dark">Dashboard Summary</h3>
          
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
                <div className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Active Meetings</div>
                <div className="text-3xl font-bold mt-2 text-text-primary dark:text-text-primary-dark">
                  {dashboardStats?.activeMeetingCount || 0}
                </div>
                <div className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1">
                  Across all your time zone configurations
                </div>
              </div>
              
              <div className="bg-background/80 dark:bg-background-dark/50 p-4 rounded-lg border border-border/20 dark:border-border-dark/20">
                <div className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Days Used</div>
                <div className="text-3xl font-bold mt-2 text-text-primary dark:text-text-primary-dark">
                  {dashboardStats?.daysActive || 0}
                </div>
                <div className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1">
                  Since account creation
                </div>
              </div>
            </div>
          )}
          
          {/* Recent Activity Section */}
          <div className="mt-8">
            <h3 className="text-xl font-semibold mb-4 text-text-primary dark:text-text-primary-dark">Recent Activity</h3>
            
            {isLoading ? (
              <div className="bg-background/80 dark:bg-background-dark/50 rounded-lg border border-border/20 dark:border-border-dark/20 divide-y divide-border dark:divide-border-dark animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-4 flex justify-between items-center">
                    <div className="flex flex-col space-y-2">
                      <div className="h-5 bg-border/50 dark:bg-border-dark/50 rounded w-48"></div>
                      <div className="h-4 bg-border/50 dark:bg-border-dark/50 rounded w-24"></div>
                    </div>
                    <div className="h-4 bg-border/50 dark:bg-border-dark/50 rounded w-20"></div>
                  </div>
                ))}
              </div>
            ) : dashboardStats?.recentActivity && dashboardStats.recentActivity.length > 0 ? (
              <div className="bg-background/80 dark:bg-background-dark/50 rounded-lg border border-border/20 dark:border-border-dark/20 divide-y divide-border dark:divide-border-dark">
                {dashboardStats.recentActivity.map((activity, index) => (
                  <div key={index} className="p-4 flex justify-between items-center">
                    <div>
                      <div className="text-text-primary dark:text-text-primary-dark font-medium">{activity.description}</div>
                      <div className="text-text-secondary dark:text-text-secondary-dark text-sm">{activity.type}</div>
                    </div>
                    <div className="text-text-secondary dark:text-text-secondary-dark text-sm">
                      {new Date(activity.timestamp).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-background/80 dark:bg-background-dark/50 p-4 rounded-lg border border-border/20 dark:border-border-dark/20 text-center">
                <p className="text-text-secondary dark:text-text-secondary-dark">No recent activity to display</p>
              </div>
            )}
          </div>
          
          {/* Quick Actions */}
          <div className="mt-8">
            <h3 className="text-xl font-semibold mb-4 text-text-primary dark:text-text-primary-dark">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <a href="/timezones" className="bg-background/80 hover:bg-background dark:bg-background-dark/50 dark:hover:bg-background-dark/70 p-4 rounded-lg border border-border/20 dark:border-border-dark/20 flex flex-col items-center justify-center text-center transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary dark:text-primary-light mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="font-medium text-text-primary dark:text-text-primary-dark">Manage Timezones</div>
                <p className="text-text-secondary dark:text-text-secondary-dark text-sm mt-1">View and edit your timezone configurations</p>
              </a>
              
              <a href="/settings" className="bg-background/80 hover:bg-background dark:bg-background-dark/50 dark:hover:bg-background-dark/70 p-4 rounded-lg border border-border/20 dark:border-border-dark/20 flex flex-col items-center justify-center text-center transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary dark:text-primary-light mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <div className="font-medium text-text-primary dark:text-text-primary-dark">Account Settings</div>
                <p className="text-text-secondary dark:text-text-secondary-dark text-sm mt-1">Update your preferences and profile</p>
              </a>
              
              {!isPro && (
                <button 
                  onClick={() => setShowUpgradeModal(true)}
                  className="bg-background/80 hover:bg-background dark:bg-background-dark/50 dark:hover:bg-background-dark/70 p-4 rounded-lg border border-border/20 dark:border-border-dark/20 flex flex-col items-center justify-center text-center transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary dark:text-primary-light mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                  <div className="font-medium text-text-primary dark:text-text-primary-dark">Upgrade to Pro</div>
                  <p className="text-text-secondary dark:text-text-secondary-dark text-sm mt-1">Get unlimited timezone sets and more</p>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Use the new UpgradeModal component */}
      <UpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />
      
    </div>
  );
};

export default DashboardPage;
