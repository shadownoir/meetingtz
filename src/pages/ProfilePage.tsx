import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../services/api';
import { Link } from 'react-router-dom';
import { DateTime } from 'luxon';
import UpgradeModal from '../components/shared/UpgradeModal';

interface ProfileFormData {
  fullName: string;
}

// Extended User interface for profile-specific properties
interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  membershipPlan: 'basic' | 'pro';
  membershipStartDate?: string;
  membershipExpiryDate?: string;
  createdAt?: string;
}

const ProfilePage: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  const [formData, setFormData] = useState<ProfileFormData>({ fullName: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  
  // Cast user to UserProfile type for accessing additional properties
  const userProfile = user as unknown as UserProfile;
  
  // Check if user is on Pro plan
  const isPro = userProfile?.membershipPlan === 'pro';
  
  // Initialize form with user data
  useEffect(() => {
    if (user) {
      setFormData({
        fullName: userProfile.fullName || '',
      });
      setIsLoading(false);
    }
  }, [user]);
  
  // Format date display
  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'Not available';
    return DateTime.fromISO(dateString).toLocaleString(DateTime.DATE_FULL);
  };
  
  // Handle form field changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsSubmitting(true);
      setErrorMessage('');
      
      await userApi.updateProfile({
        fullName: formData.fullName
      });
      
      // Update the user profile in the AuthContext
      updateUserProfile({ fullName: formData.fullName });
      
      setSuccessMessage('Profile updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Failed to update profile:', error);
      setErrorMessage('Failed to update profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  if (isLoading) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <div className="bg-card dark:bg-card-dark p-8 rounded-lg shadow-md border border-border/30 dark:border-border-dark/30">
          <div className="animate-pulse flex flex-col space-y-4">
            <div className="h-8 bg-border/50 dark:bg-border-dark/50 rounded w-1/4"></div>
            <div className="h-4 bg-border/50 dark:bg-border-dark/50 rounded w-full"></div>
            <div className="h-4 bg-border/50 dark:bg-border-dark/50 rounded w-5/6"></div>
            <div className="h-24 bg-border/50 dark:bg-border-dark/50 rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      {/* Page header with background */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white p-12 rounded-lg mb-8 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-white opacity-10 rounded-full"></div>
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-accent opacity-10 rounded-full"></div>
        
        {/* Header content */}
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">My Profile</h1>
          <p className="text-white/90 max-w-3xl">
            Manage your personal information and account details
          </p>
        </div>
      </div>
      
      {/* Success message */}
      {successMessage && (
        <div className="fixed bottom-4 right-4 bg-success dark:bg-success-dark text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center space-x-2 animate-fade-in-up">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span>{successMessage}</span>
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-8">
        {/* Left column - Account Information */}
        <div className="lg:col-span-4">
          <div className="bg-card dark:bg-card-dark p-8 rounded-lg shadow-md border border-border/30 dark:border-border-dark/30 h-full">
            <div className="flex items-center mb-8">
              <div className="bg-primary/10 dark:bg-primary-light/10 p-3 rounded-lg mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary dark:text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h2 className="text-xl font-display font-semibold text-text-primary dark:text-text-primary-dark">
                Account Information
              </h2>
            </div>
            
            {/* Display error message */}
            {errorMessage && (
              <div className="mb-6 p-4 bg-error/10 dark:bg-error-dark/10 border border-error/30 dark:border-error-dark/30 text-error dark:text-error-dark rounded-lg">
                {errorMessage}
              </div>
            )}
            
            <form onSubmit={handleSubmit}>
              {/* Full Name */}
              <div className="mb-6">
                <label 
                  htmlFor="fullName" 
                  className="block text-text-primary dark:text-text-primary-dark font-medium mb-2"
                >
                  Full Name
                </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-border dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 dark:focus:ring-primary-light/50 bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark"
                  required
                />
              </div>
              
              {/* Email - Read Only */}
              <div className="mb-10">
                <label 
                  htmlFor="email" 
                  className="block text-text-primary dark:text-text-primary-dark font-medium mb-2"
                >
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={userProfile.email || ''}
                  className="w-full px-4 py-2 border border-border/50 dark:border-border-dark/50 rounded-lg bg-background/50 dark:bg-background-dark/50 text-text-secondary dark:text-text-secondary-dark cursor-not-allowed"
                  disabled
                />
                <p className="mt-1 text-sm text-text-secondary dark:text-text-secondary-dark">
                  Email cannot be changed
                </p>
              </div>
              
              {/* Submit Button */}
              <div className="mt-8">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3 px-4 rounded-lg transition-all ${
                    isSubmitting
                      ? 'bg-primary/70 dark:bg-primary-light/70 cursor-not-allowed'
                      : 'bg-primary hover:bg-primary/90 dark:bg-primary-light dark:hover:bg-primary-light/90'
                  } text-white dark:text-background-dark font-semibold flex items-center justify-center`}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </>
                  ) : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
        
        {/* Right column - Membership Information */}
        <div className="lg:col-span-3">
          <div className="bg-card dark:bg-card-dark p-8 rounded-lg shadow-md border border-border/30 dark:border-border-dark/30 h-full">
            <div className="flex items-center mb-8">
              <div className={`${isPro ? 'bg-success/10 dark:bg-success-dark/10' : 'bg-secondary/10 dark:bg-secondary-light/10'} p-3 rounded-lg mr-4`}>
                <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${isPro ? 'text-success dark:text-success-dark' : 'text-secondary dark:text-secondary-light'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <h2 className="text-xl font-display font-semibold text-text-primary dark:text-text-primary-dark">
                Membership Status
              </h2>
            </div>
            
            <div className="mb-6 border-b border-border/30 dark:border-border-dark/30 pb-6">
              <div className="flex items-center mb-3">
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isPro 
                    ? 'bg-success/10 dark:bg-success-dark/10 text-success dark:text-success-dark' 
                    : 'bg-secondary/10 dark:bg-secondary-light/10 text-secondary dark:text-secondary-light'
                }`}>
                  {isPro ? 'Pro Plan' : 'Basic Plan'}
                </div>
              </div>
              
              <p className="text-text-secondary dark:text-text-secondary-dark mb-4">
                {isPro 
                  ? 'You are currently on the Pro plan with unlimited timezones and configurations.' 
                  : 'You are currently on the Basic plan. Upgrade to Pro for unlimited timezones and configurations.'}
              </p>
              
              {userProfile.membershipStartDate && (
                <div className="mb-2">
                  <span className="text-text-secondary dark:text-text-secondary-dark font-medium">Member since: </span>
                  <span className="text-text-primary dark:text-text-primary-dark">{formatDate(userProfile.membershipStartDate)}</span>
                </div>
              )}
              
              {isPro && userProfile.membershipExpiryDate && (
                <div className="mb-2">
                  <span className="text-text-secondary dark:text-text-secondary-dark font-medium">Membership renews: </span>
                  <span className="text-text-primary dark:text-text-primary-dark">{formatDate(userProfile.membershipExpiryDate)}</span>
                </div>
              )}
            </div>
            
            {/* Upgrade or Plan Management Button */}
            <div className="mt-6">
              {isPro ? (
                <Link 
                  to="/settings" 
                  className="block w-full py-3 px-4 bg-card hover:bg-background dark:bg-card-dark dark:hover:bg-background-dark border border-primary dark:border-primary-light text-primary dark:text-primary-light font-semibold rounded-lg text-center transition-colors"
                >
                  Manage Settings
                </Link>
              ) : (
                <button
                  onClick={() => setShowUpgradeModal(true)}
                  className="w-full py-3 px-4 bg-primary hover:bg-primary/90 dark:bg-primary-light dark:hover:bg-primary-light/90 text-white dark:text-background-dark font-semibold rounded-lg transition-colors"
                >
                  Upgrade to Pro
                </button>
              )}
            </div>
            
            {/* Account Created */}
            <div className="mt-10 text-sm text-text-secondary dark:text-text-secondary-dark">
              <p>Account created on {formatDate(userProfile.createdAt)}</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Upgrade Modal */}
      <UpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />
    </div>
  );
};

export default ProfilePage;
