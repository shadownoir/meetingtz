import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

const TermsPage: React.FC = () => {
  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Page header with background */}
        <div className="bg-gradient-to-r from-primary to-accent dark:from-primary-dark dark:to-accent-light text-white p-8 md:p-12 rounded-card mb-8 relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-white opacity-10 rounded-full translate-x-1/3 -translate-y-1/3"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-x-1/3 translate-y-1/3"></div>
          
          <div className="relative z-10">
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-3 tracking-tight">Terms of Service</h1>
            <p className="text-white/80">Last Updated: March 28, 2025</p>
          </div>
        </div>
        
        <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card border border-border/30 dark:border-border-dark/30 mb-8">
          <div className="prose max-w-none dark:prose-invert text-text-secondary dark:text-text-secondary-dark">
            <div className="bg-background dark:bg-background-dark p-4 rounded-card border border-border dark:border-border-dark text-sm text-text-secondary dark:text-text-secondary-dark mb-6">
              <p className="font-medium text-text-primary dark:text-text-primary-dark mb-1">Demonstration notice</p>
              <p>
                MeetingTZ is a free, open-source demonstration project. The Pro plan, its price and the checkout are simulated: no payment is required or processed. Features mentioned below that are not available in the application (for example Google Calendar integration, export and team sharing) are not implemented, and the clauses about paid subscriptions, billing and refunds are illustrative sample text. The source code is separately released under the MIT License (see the LICENSE file in the project repository), which governs your use, copying, modification and redistribution of the source code. The restrictions in section 2 apply to the hosted Service and its content, not to the source code.
              </p>
            </div>

            <p className="text-text-primary dark:text-text-primary-dark">
              By accessing or using the Meeting Timezone Visualizer ("the Service"), you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing the Service.
            </p>

            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">1. Agreement to Terms</h2>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              By accessing or using the Meeting Timezone Visualizer ("the Service"), you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing the Service.
            </p>

            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">2. Use License</h2>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              Permission is granted to temporarily use the Service for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
            </p>
            <ul className="list-disc pl-6 my-4 space-y-2 text-text-secondary dark:text-text-secondary-dark">
              <li>Modify or copy the materials;</li>
              <li>Use the materials for any commercial purpose;</li>
              <li>Attempt to decompile or reverse engineer any software contained in the Service;</li>
              <li>Remove any copyright or other proprietary notations from the materials;</li>
              <li>Transfer the materials to another person or "mirror" the materials on any other server.</li>
            </ul>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              This license shall automatically terminate if you violate any of these restrictions and may be terminated by Meeting Timezone Visualizer at any time.
            </p>

            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">3. Membership and Subscription</h2>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              The Service offers two membership tiers:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <div className="bg-background dark:bg-background-dark p-6 rounded-card border border-border dark:border-border-dark">
                <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark mb-2">Basic (Free)</h3>
                <p className="text-text-secondary dark:text-text-secondary-dark">Provides access to core time zone visualization features with certain limitations:</p>
                <ul className="list-disc pl-6 mt-2 space-y-1 text-sm text-text-secondary dark:text-text-secondary-dark">
                  <li>Up to 3 saved timezone configurations</li>
                  <li>Basic timeline visualization</li>
                  <li>Standard support</li>
                </ul>
              </div>
              <div className="bg-primary/5 dark:bg-primary-light/10 p-6 rounded-card border border-primary/20 dark:border-primary-light/20">
                <h3 className="text-lg font-medium text-primary dark:text-primary-light mb-2">Pro ($5/month)</h3>
                <p className="text-text-secondary dark:text-text-secondary-dark">Provides access to all features including:</p>
                <ul className="list-disc pl-6 mt-2 space-y-1 text-sm text-text-secondary dark:text-text-secondary-dark">
                  <li>Unlimited saved configurations</li>
                  <li>Google Calendar integration</li>
                  <li>Export functionality</li>
                  <li>Team sharing features</li>
                  <li>Priority support</li>
                </ul>
              </div>
            </div>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              For Pro subscribers:
            </p>
            <ul className="list-disc pl-6 my-4 space-y-2 text-text-secondary dark:text-text-secondary-dark">
              <li>Subscription fees are billed in advance on a monthly basis.</li>
              <li>You may cancel your subscription at any time through your account settings.</li>
              <li>Upon cancellation, you will retain access to Pro features until the end of your current billing period.</li>
              <li>No refunds or credits will be provided for partial months of service or for periods where the account was not used.</li>
            </ul>

            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">4. Accuracy of Materials</h2>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              The materials appearing on the Service could include technical, typographical, or photographic errors. Meeting Timezone Visualizer does not warrant that any of the materials on its Service are accurate, complete, or current. Meeting Timezone Visualizer may make changes to the materials contained on its Service at any time without notice. However, Meeting Timezone Visualizer does not make any commitment to update the materials.
            </p>

            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">5. Links</h2>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              Meeting Timezone Visualizer has not reviewed all of the sites linked to its Service and is not responsible for the contents of any such linked site. The inclusion of any link does not imply endorsement by Meeting Timezone Visualizer of the site. Use of any such linked website is at the user's own risk.
            </p>

            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">6. Modifications</h2>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              Meeting Timezone Visualizer may revise these terms of service for its Service at any time without notice. By using this Service, you are agreeing to be bound by the then current version of these terms of service.
            </p>

            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">7. Governing Law</h2>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              These terms and conditions are governed by and construed in accordance with the laws of the United States and you irrevocably submit to the exclusive jurisdiction of the courts in that State or location.
            </p>
          </div>
        </div>
        
        <div className="bg-card dark:bg-card-dark p-6 rounded-card shadow-card border border-border/30 dark:border-border-dark/30 text-center mb-12">
          <p className="text-text-secondary dark:text-text-secondary-dark">
            Have questions about our Terms of Service? 
            <Link to="/contact" className="text-primary dark:text-primary-light hover:underline ml-1">Contact us</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsPage;
