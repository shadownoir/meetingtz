import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

const PrivacyPage: React.FC = () => {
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
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-3 tracking-tight">Privacy Policy</h1>
            <p className="text-white/80">Last Updated: March 28, 2025</p>
          </div>
        </div>
        
        <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card border border-border/30 dark:border-border-dark/30 mb-8">
          <div className="prose max-w-none dark:prose-invert text-text-secondary dark:text-text-secondary-dark">
            <div className="bg-background dark:bg-background-dark p-4 rounded-card border border-border dark:border-border-dark text-sm text-text-secondary dark:text-text-secondary-dark mb-6">
              <p className="font-medium text-text-primary dark:text-text-primary-dark mb-1">Demonstration notice</p>
              <p>
                MeetingTZ is a free, open-source demonstration project. The Pro plan and checkout are simulated, and no payment information is collected or processed. Statements below about payment processors apply only if a deployment adds real payments.
              </p>
            </div>

            <p className="text-text-primary dark:text-text-primary-dark">
              At Meeting Timezone Visualizer, we respect your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our service.
            </p>
            
            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">1. Information We Collect</h2>
            
            <h3 className="text-lg font-medium mt-6 mb-3 text-text-primary dark:text-text-primary-dark">1.1 Personal Data</h3>
            <p>We may collect personal identification information from users in various ways, including, but not limited to:</p>
            <ul className="list-disc pl-6 my-4 space-y-2">
              <li>Account registration information (name, email address)</li>
              <li>Payment information for Pro subscribers (processed securely via third-party payment processors)</li>
              <li>User preferences and saved configurations</li>
              <li>Time zone and location data that you provide explicitly</li>
            </ul>
            
            <h3 className="text-lg font-medium mt-6 mb-3 text-text-primary dark:text-text-primary-dark">1.2 Usage Data</h3>
            <p>We may collect non-personal identification information about users whenever they interact with our Service. This may include:</p>
            <ul className="list-disc pl-6 my-4 space-y-2">
              <li>Browser type and version</li>
              <li>Operating system</li>
              <li>Access time and date</li>
              <li>Pages visited</li>
              <li>Time spent on pages</li>
              <li>Other statistics</li>
            </ul>
            
            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">2. How We Use Your Information</h2>
            <p>We may use the information we collect from you for the following purposes:</p>
            <ul className="list-disc pl-6 my-4 space-y-2">
              <li>To provide and maintain our Service</li>
              <li>To process your subscription payments</li>
              <li>To notify you about changes to our Service</li>
              <li>To allow you to participate in interactive features of our Service</li>
              <li>To provide customer support</li>
              <li>To gather analysis or valuable information so that we can improve our Service</li>
              <li>To monitor the usage of our Service</li>
              <li>To detect, prevent and address technical issues</li>
            </ul>
            
            <div className="bg-background dark:bg-background-dark p-6 rounded-card my-8 border border-border dark:border-border-dark">
              <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark mb-3">Data Protection Commitment</h3>
              <p className="mb-3">
                We implement strong security measures to maintain the safety of your personal information when you enter, submit, or access your personal information.
              </p>
              <p>
                All payment transactions are processed through secure payment gateway providers. We do not store or process payment card details on our servers.
              </p>
            </div>
            
            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">3. Data Retention</h2>
            <p>
              We will retain your Personal Data only for as long as is necessary for the purposes set out in this Privacy Policy. We will retain and use your Personal Data to the extent necessary to comply with our legal obligations, resolve disputes, and enforce our legal agreements and policies.
            </p>
            <p className="mt-4">
              We will also retain Usage Data for internal analysis purposes. Usage Data is generally retained for a shorter period of time, except when this data is used to strengthen the security or to improve the functionality of our Service, or we are legally obligated to retain this data for longer time periods.
            </p>
            
            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">4. Data Transfer</h2>
            <p>
              Your information, including Personal Data, may be transferred to — and maintained on — computers located outside of your state, province, country or other governmental jurisdiction where the data protection laws may differ from those of your jurisdiction.
            </p>
            <p className="mt-4">
              If you are located outside the United States and choose to provide information to us, please note that we transfer the data, including Personal Data, to the United States and process it there.
            </p>
            <p className="mt-4">
              Your consent to this Privacy Policy followed by your submission of such information represents your agreement to that transfer.
            </p>
            
            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">5. Disclosure of Data</h2>
            <h3 className="text-lg font-medium mt-6 mb-3 text-text-primary dark:text-text-primary-dark">5.1 Legal Requirements</h3>
            <p>
              Meeting Timezone Visualizer may disclose your Personal Data in the good faith belief that such action is necessary to:
            </p>
            <ul className="list-disc pl-6 my-4 space-y-2">
              <li>Comply with a legal obligation</li>
              <li>Protect and defend the rights or property of Meeting Timezone Visualizer</li>
              <li>Prevent or investigate possible wrongdoing in connection with the Service</li>
              <li>Protect the personal safety of users of the Service or the public</li>
              <li>Protect against legal liability</li>
            </ul>
            
            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">6. Your Data Protection Rights</h2>
            <p>
              If you are a resident of the European Economic Area (EEA), you have certain data protection rights. Meeting Timezone Visualizer aims to take reasonable steps to allow you to correct, amend, delete, or limit the use of your Personal Data.
            </p>
            <p className="mt-4">
              If you wish to be informed what Personal Data we hold about you and if you want it to be removed from our systems, please contact us.
            </p>
            <p className="mt-4">
              In certain circumstances, you have the following data protection rights:
            </p>
            <ul className="list-disc pl-6 my-4 space-y-2">
              <li><span className="font-medium text-text-primary dark:text-text-primary-dark">The right to access, update or to delete</span> the information we have on you.</li>
              <li><span className="font-medium text-text-primary dark:text-text-primary-dark">The right of rectification.</span> You have the right to have your information rectified if that information is inaccurate or incomplete.</li>
              <li><span className="font-medium text-text-primary dark:text-text-primary-dark">The right to object.</span> You have the right to object to our processing of your Personal Data.</li>
              <li><span className="font-medium text-text-primary dark:text-text-primary-dark">The right of restriction.</span> You have the right to request that we restrict the processing of your personal information.</li>
              <li><span className="font-medium text-text-primary dark:text-text-primary-dark">The right to data portability.</span> You have the right to be provided with a copy of the information we have on you in a structured, machine-readable and commonly used format.</li>
              <li><span className="font-medium text-text-primary dark:text-text-primary-dark">The right to withdraw consent.</span> You also have the right to withdraw your consent at any time where Meeting Timezone Visualizer relied on your consent to process your personal information.</li>
            </ul>
            
            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">7. Service Providers</h2>
            <p>
              We may employ third-party companies and individuals to facilitate our Service ("Service Providers"), to provide the Service on our behalf, to perform Service-related services or to assist us in analyzing how our Service is used.
            </p>
            <p className="mt-4">
              These third parties have access to your Personal Data only to perform these tasks on our behalf and are obligated not to disclose or use it for any other purpose.
            </p>
            
            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">8. Children's Privacy</h2>
            <p>
              Our Service does not address anyone under the age of 18 ("Children"). We do not knowingly collect personally identifiable information from anyone under the age of 18. If you are a parent or guardian and you are aware that your Children has provided us with Personal Data, please contact us. If we become aware that we have collected Personal Data from children without verification of parental consent, we take steps to remove that information from our servers.
            </p>
            
            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">9. Changes to This Privacy Policy</h2>
            <p>
              We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.
            </p>
            <p className="mt-4">
              We will let you know via email and/or a prominent notice on our Service, prior to the change becoming effective and update the "Last Updated" date at the top of this Privacy Policy.
            </p>
            <p className="mt-4">
              You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.
            </p>
            
            <h2 className="text-xl font-display font-semibold mt-8 mb-4 text-text-primary dark:text-text-primary-dark">10. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us:
            </p>
            <ul className="list-disc pl-6 my-4 space-y-2">
              <li>By opening an issue: <a href="https://github.com/shadownoir/meetingtz/issues" target="_blank" rel="noopener noreferrer" className="text-primary dark:text-primary-light hover:underline">github.com/shadownoir/meetingtz/issues</a></li>
              <li>By visiting the contact page on our website: <Link to="/contact" className="text-primary dark:text-primary-light hover:underline">Contact Us</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="bg-card dark:bg-card-dark p-6 rounded-card shadow-card border border-border dark:border-border-dark text-center mb-12">
          <p className="text-text-secondary dark:text-text-secondary-dark">
            Have questions about our Privacy Policy? 
            <Link to="/contact" className="text-primary dark:text-primary-light hover:underline ml-1">Contact us</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPage;
