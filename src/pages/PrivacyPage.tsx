import React from 'react';
import { Link } from 'react-router-dom';

const PrivacyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Privacy Policy</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="prose max-w-none">
          <p className="mb-4">Last Updated: March 28, 2025</p>
          
          <p className="mb-4">
            At Meeting Timezone Visualizer, we respect your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our service.
          </p>
          
          <h2 className="text-xl font-semibold mt-6 mb-4">1. Information We Collect</h2>
          <h3 className="text-lg font-medium mt-4 mb-2">1.1 Personal Data</h3>
          <p>We may collect personal identification information from users in various ways, including, but not limited to:</p>
          <ul className="list-disc pl-6 my-4">
            <li>Account registration information (name, email address)</li>
            <li>Payment information for Pro subscribers (processed securely via third-party payment processors)</li>
            <li>User preferences and saved configurations</li>
            <li>Time zone and location data that you provide explicitly</li>
          </ul>
          
          <h3 className="text-lg font-medium mt-4 mb-2">1.2 Usage Data</h3>
          <p>We may collect non-personal identification information about users whenever they interact with our Service. This may include:</p>
          <ul className="list-disc pl-6 my-4">
            <li>Browser type and version</li>
            <li>Operating system</li>
            <li>Access time and date</li>
            <li>Pages visited</li>
            <li>Time spent on pages</li>
            <li>Other statistics</li>
          </ul>
          
          <h2 className="text-xl font-semibold mt-6 mb-4">2. How We Use Your Information</h2>
          <p>We may use the information we collect from you for the following purposes:</p>
          <ul className="list-disc pl-6 my-4">
            <li>To provide and maintain our Service</li>
            <li>To process your subscription payments</li>
            <li>To notify you about changes to our Service</li>
            <li>To allow you to participate in interactive features of our Service</li>
            <li>To provide customer support</li>
            <li>To gather analysis or valuable information so that we can improve our Service</li>
            <li>To monitor the usage of our Service</li>
            <li>To detect, prevent and address technical issues</li>
          </ul>
          
          <h2 className="text-xl font-semibold mt-6 mb-4">3. Data Security</h2>
          <p>
            We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.
          </p>
          
          <h2 className="text-xl font-semibold mt-6 mb-4">4. Data Retention</h2>
          <p>
            We will retain your personal information only for as long as is necessary for the purposes set out in this Privacy Policy. We will retain and use your information to the extent necessary to comply with our legal obligations, resolve disputes, and enforce our policies.
          </p>
          
          <h2 className="text-xl font-semibold mt-6 mb-4">5. Third-Party Services</h2>
          <p>
            Our Service may contain links to third-party websites or services that are not owned or controlled by Meeting Timezone Visualizer. We have no control over, and assume no responsibility for, the content, privacy policies, or practices of any third-party websites or services.
          </p>
          <p>
            For Pro users, we may integrate with third-party services such as Google Calendar. These integrations are always opt-in, and you can disconnect them at any time. When you connect these services, please review their privacy policies as well.
          </p>
          
          <h2 className="text-xl font-semibold mt-6 mb-4">6. Children's Privacy</h2>
          <p>
            Our Service does not address anyone under the age of 13. We do not knowingly collect personally identifiable information from children under 13. If you are a parent or guardian and you are aware that your child has provided us with personal data, please contact us so that we can take necessary actions.
          </p>
          
          <h2 className="text-xl font-semibold mt-6 mb-4">7. Your Data Protection Rights</h2>
          <p>
            Depending on your location, you may have the following data protection rights:
          </p>
          <ul className="list-disc pl-6 my-4">
            <li>The right to access, update, or delete the information we have on you</li>
            <li>The right of rectification - the right to have your information corrected if it is inaccurate or incomplete</li>
            <li>The right to object to our processing of your personal data</li>
            <li>The right of restriction - the right to request that we restrict the processing of your personal information</li>
            <li>The right to data portability - the right to be provided with a copy of your personal data in a structured, machine-readable format</li>
            <li>The right to withdraw consent - the right to withdraw your consent at any time where we relied on your consent to process your personal information</li>
          </ul>
          
          <h2 className="text-xl font-semibold mt-6 mb-4">8. Cookies and Tracking Technologies</h2>
          <p>
            We use cookies and similar tracking technologies to track the activity on our Service and hold certain information. Cookies are files with a small amount of data which may include an anonymous unique identifier. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.
          </p>
          
          <h2 className="text-xl font-semibold mt-6 mb-4">9. Changes to This Privacy Policy</h2>
          <p>
            We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date at the top of this Privacy Policy. You are advised to review this Privacy Policy periodically for any changes.
          </p>
          
          <h2 className="text-xl font-semibold mt-6 mb-4">10. Contact Us</h2>
          <p>
            If you have any questions about this Privacy Policy, please contact us:
          </p>
          <p>Email: privacy@meetingtz.app</p>
        </div>
        
        <div className="mt-8 pt-6 border-t border-gray-200">
          <Link to="/terms" className="text-primary hover:underline">View Terms of Service</Link>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPage;
