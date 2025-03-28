import React from 'react';
import { Link } from 'react-router-dom';

const TermsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Terms of Service</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="prose max-w-none">
          <p className="mb-4">Last Updated: March 28, 2025</p>
          
          <h2 className="text-xl font-semibold mt-6 mb-4">1. Agreement to Terms</h2>
          <p>
            By accessing or using the Meeting Timezone Visualizer ("the Service"), you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing the Service.
          </p>

          <h2 className="text-xl font-semibold mt-6 mb-4">2. Use License</h2>
          <p>
            Permission is granted to temporarily use the Service for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
          </p>
          <ul className="list-disc pl-6 my-4">
            <li>Modify or copy the materials;</li>
            <li>Use the materials for any commercial purpose;</li>
            <li>Attempt to decompile or reverse engineer any software contained in the Service;</li>
            <li>Remove any copyright or other proprietary notations from the materials;</li>
            <li>Transfer the materials to another person or "mirror" the materials on any other server.</li>
          </ul>
          <p>
            This license shall automatically terminate if you violate any of these restrictions and may be terminated by Meeting Timezone Visualizer at any time.
          </p>

          <h2 className="text-xl font-semibold mt-6 mb-4">3. Membership and Subscription</h2>
          <p>
            The Service offers two membership tiers:
          </p>
          <ul className="list-disc pl-6 my-4">
            <li><strong>Basic (Free):</strong> Provides access to core time zone visualization features with certain limitations.</li>
            <li><strong>Pro ($5/month):</strong> Provides access to all features including Google Calendar integration, unlimited saved configurations, exports, and team sharing features.</li>
          </ul>
          <p>
            For Pro subscribers:
          </p>
          <ul className="list-disc pl-6 my-4">
            <li>Subscription fees are billed on a monthly basis;</li>
            <li>You may cancel your subscription at any time, but no refunds will be provided for the current billing period;</li>
            <li>Price changes will be notified in advance via email;</li>
            <li>You are responsible for maintaining the confidentiality of your payment information.</li>
          </ul>
          
          <h2 className="text-xl font-semibold mt-6 mb-4">4. User Accounts</h2>
          <p>
            When you create an account with us, you must provide information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account.
          </p>
          <p>
            You are responsible for safeguarding the password that you use to access the Service and for any activities or actions under your password.
          </p>
          <p>
            You agree not to disclose your password to any third party. You must notify us immediately upon becoming aware of any breach of security or unauthorized use of your account.
          </p>

          <h2 className="text-xl font-semibold mt-6 mb-4">5. Disclaimer</h2>
          <p>
            The materials on the Service are provided on an 'as is' basis. Meeting Timezone Visualizer makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
          </p>
          <p>
            Further, Meeting Timezone Visualizer does not warrant or make any representations concerning the accuracy, likely results, or reliability of the use of the materials on its website or otherwise relating to such materials or on any sites linked to this site.
          </p>

          <h2 className="text-xl font-semibold mt-6 mb-4">6. Limitations</h2>
          <p>
            In no event shall Meeting Timezone Visualizer or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the Service, even if Meeting Timezone Visualizer or a Meeting Timezone Visualizer authorized representative has been notified orally or in writing of the possibility of such damage.
          </p>

          <h2 className="text-xl font-semibold mt-6 mb-4">7. Links</h2>
          <p>
            Meeting Timezone Visualizer has not reviewed all of the sites linked to its Service and is not responsible for the contents of any such linked site. The inclusion of any link does not imply endorsement by Meeting Timezone Visualizer of the site. Use of any such linked website is at the user's own risk.
          </p>

          <h2 className="text-xl font-semibold mt-6 mb-4">8. Modifications</h2>
          <p>
            Meeting Timezone Visualizer may revise these terms of service for its Service at any time without notice. By using this Service you are agreeing to be bound by the then current version of these terms of service.
          </p>

          <h2 className="text-xl font-semibold mt-6 mb-4">9. Governing Law</h2>
          <p>
            These terms and conditions are governed by and construed in accordance with the laws of [Your Country] and you irrevocably submit to the exclusive jurisdiction of the courts in that location.
          </p>

          <h2 className="text-xl font-semibold mt-6 mb-4">10. Contact Information</h2>
          <p>
            If you have any questions about these Terms, please contact us at:
          </p>
          <p>Email: contact@meetingtz.app</p>
        </div>
        
        <div className="mt-8 pt-6 border-t border-gray-200">
          <Link to="/privacy" className="text-primary hover:underline">View Privacy Policy</Link>
        </div>
      </div>
    </div>
  );
};

export default TermsPage;
