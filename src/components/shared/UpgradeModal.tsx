import React, { useState } from 'react';
import { userApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose }) => {
  const [upgradeMessage, setUpgradeMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { user, updateUserMembership } = useAuth();
  
  // Check if user is already Pro to adjust button text
  const isPro = user?.membershipPlan === 'pro';
  
  if (!isOpen) return null;
  
  // Simulated checkout: MeetingTZ is free and no payment is processed.
  const handleUpgradeClick = async () => {
    // If user is already Pro, just close the modal
    if (isPro) {
      onClose();
      return;
    }
    
    try {
      setIsLoading(true);
      const response = await userApi.upgradeToPro();
      
      // Update the user in the AuthContext with the new membership plan
      if (response && response.user) {
        updateUserMembership('pro');
        
        setUpgradeMessage("🎉 Successfully upgraded to Pro plan! Thank you for your purchase. As a token of our appreciation, enjoy unlimited configurations on us!");
        setTimeout(() => {
          onClose();
        }, 3500);
      }
    } catch (error) {
      console.error('Error upgrading to Pro:', error);
      setUpgradeMessage("Failed to upgrade. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50">
      <div className="bg-card dark:bg-card-dark rounded-lg shadow-xl p-6 max-w-md w-full border border-border/30 dark:border-border-dark">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-semibold text-text-primary dark:text-text-primary-dark">Upgrade to Pro</h3>
          <button 
            onClick={onClose}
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
              Unlimited timezones
            </li>
            <li className="flex items-center text-text-primary dark:text-text-primary-dark">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Unlimited configurations
            </li>
            <li className="flex items-center text-text-primary dark:text-text-primary-dark">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success dark:text-success-dark mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              No advertisements
            </li>
          </ul>
        </div>
        <div className="bg-background/40 dark:bg-background-dark/60 p-4 rounded-lg mb-4">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-xl font-semibold text-text-primary dark:text-text-primary-dark">$4.99</div>
              <div className="text-sm text-text-secondary dark:text-text-secondary-dark">per month</div>
            </div>
            <div className="bg-success/10 text-success dark:bg-success-dark/10 dark:text-success-dark px-2 py-1 rounded text-sm font-medium">
              Best Value
            </div>
          </div>
        </div>
        <div className="flex flex-col space-y-3">
          {upgradeMessage && (
            <div className={`${
              upgradeMessage.includes('Successfully') 
                ? 'bg-success/10 dark:bg-success-dark/10 border border-success/30 dark:border-success-dark/30 text-success dark:text-success-dark' 
                : 'bg-warning/10 dark:bg-warning-dark/10 border border-warning/30 dark:border-warning-dark/30 text-warning dark:text-warning-dark'
            } p-3 rounded-lg text-center mb-2`}>
              {upgradeMessage}
            </div>
          )}
          <div className="flex space-x-3">
            <button 
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-border dark:border-border-dark rounded-lg text-text-primary dark:text-text-primary-dark bg-card hover:bg-background dark:bg-card-dark dark:hover:bg-background-dark/70 transition-colors"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button 
              onClick={handleUpgradeClick}
              className={`flex-1 py-2 px-4 ${isPro 
                ? 'bg-success hover:bg-success/90 dark:bg-success-dark dark:hover:bg-success-dark/90' 
                : 'bg-primary hover:bg-primary/90 dark:bg-primary-light dark:hover:bg-primary-light/90'} 
                ${isLoading ? 'opacity-70' : ''} text-white dark:text-background-dark rounded-lg transition-colors flex items-center justify-center`}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </>
              ) : isPro ? 'Already Pro' : 'Upgrade Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpgradeModal;
