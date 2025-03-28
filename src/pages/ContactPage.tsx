import React, { useState, useEffect } from 'react'

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  
  // Scroll to top when the component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false)
      setSubmitSuccess(true)
      setFormData({ name: '', email: '', subject: '', message: '' })
      
      // Reset success message after 5 seconds
      setTimeout(() => {
        setSubmitSuccess(false)
      }, 5000)
    }, 1500)
  }
  
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="max-w-6xl mx-auto">
        {/* Page header with background */}
        <div className="bg-gradient-to-r from-primary to-secondary dark:from-primary-dark to-secondary text-white p-12 rounded-card mb-12 relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-white opacity-10 rounded-full translate-x-1/3 -translate-y-1/3"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-x-1/3 translate-y-1/3"></div>
          
          <div className="relative z-10">
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-4 tracking-tight">Contact Us</h1>
            <p className="text-lg text-white/80 max-w-xl">
              Have questions, suggestions, or need help? We're here to assist you with any inquiries about Meeting Time Zone Visualizer.
            </p>
          </div>
        </div>
      
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mb-12">
          {/* Contact information */}
          <div className="lg:col-span-2">
            <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card border border-border/30 dark:border-border-dark/30 h-full relative overflow-hidden">
              {/* Decorative background element */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 dark:bg-primary-light/5 rounded-full -mr-10 -mt-10"></div>
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-secondary/5 dark:bg-secondary-light/5 rounded-full -ml-16 -mb-16"></div>
              
              <div className="relative z-10">
                <h3 className="text-xl font-display font-semibold mb-8 text-text-primary dark:text-text-primary-dark flex items-center">
                  <span className="bg-primary/10 dark:bg-primary-light/10 text-primary dark:text-primary-light p-1.5 rounded-md mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </span>
                  Get In Touch
                </h3>
                
                <div className="space-y-8">
                  <div className="transform hover:translate-x-1 transition-transform duration-200">
                    <div className="flex items-start">
                      <div className="mt-1 w-12 h-12 bg-primary/10 dark:bg-primary-light/10 rounded-lg flex items-center justify-center mr-4 text-primary dark:text-primary-light shadow-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-text-primary dark:text-text-primary-dark text-lg">Email</p>
                        <p className="text-text-secondary dark:text-text-secondary-dark mt-1 mb-2">contact@meetingtz.app</p>
                        <a 
                          href="mailto:contact@meetingtz.app" 
                          className="inline-flex items-center text-primary dark:text-primary-light text-sm font-medium px-3 py-1.5 rounded-full bg-primary/5 dark:bg-primary-light/5 hover:bg-primary/10 dark:hover:bg-primary-light/10 transition-colors duration-200"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          Send an email
                        </a>
                      </div>
                    </div>
                  </div>
                  
                  <div className="transform hover:translate-x-1 transition-transform duration-200">
                    <div className="flex items-start">
                      <div className="mt-1 w-12 h-12 bg-secondary/10 dark:bg-secondary-light/10 rounded-lg flex items-center justify-center mr-4 text-secondary dark:text-secondary-light shadow-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-text-primary dark:text-text-primary-dark text-lg">Office</p>
                        <div className="text-text-secondary dark:text-text-secondary-dark mt-1 bg-background/50 dark:bg-background-dark/50 px-4 py-3 rounded-md border border-border/30 dark:border-border-dark/30 shadow-sm">
                          <p>123 Time Zone Avenue</p>
                          <p>San Francisco, CA 94105</p>
                          <p>United States</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="transform hover:translate-x-1 transition-transform duration-200">
                    <div className="flex items-start">
                      <div className="mt-1 w-12 h-12 bg-accent/10 dark:bg-accent-light/10 rounded-lg flex items-center justify-center mr-4 text-accent dark:text-accent-light shadow-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="w-full">
                        <p className="font-semibold text-text-primary dark:text-text-primary-dark text-lg">Hours</p>
                        <div className="text-text-secondary dark:text-text-secondary-dark mt-2 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center px-3 py-2 bg-background/50 dark:bg-background-dark/50 rounded-md border-l-4 border-primary/70 dark:border-primary-light/70">
                            <span className="font-medium whitespace-nowrap mb-1 sm:mb-0">Monday - Friday:</span>
                            <span className="bg-white dark:bg-card-dark px-3 py-1.5 rounded text-sm shadow-sm ml-auto sm:ml-4">9:00 AM - 6:00 PM (PST)</span>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center px-3 py-2 bg-background/50 dark:bg-background-dark/50 rounded-md border-l-4 border-secondary/70 dark:border-secondary-light/70">
                            <span className="font-medium whitespace-nowrap mb-1 sm:mb-0">Saturday:</span>
                            <span className="bg-white dark:bg-card-dark px-3 py-1.5 rounded text-sm shadow-sm ml-auto sm:ml-4">10:00 AM - 2:00 PM (PST)</span>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center px-3 py-2 bg-background/50 dark:bg-background-dark/50 rounded-md border-l-4 border-error/70 dark:border-error-dark/70">
                            <span className="font-medium whitespace-nowrap mb-1 sm:mb-0">Sunday:</span>
                            <span className="bg-white dark:bg-card-dark px-3 py-1.5 rounded text-sm shadow-sm ml-auto sm:ml-4">Closed</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Social Media Links */}
              <div className="mt-10 pt-6 border-t border-border dark:border-border-dark relative z-10">
                <p className="text-text-primary dark:text-text-primary-dark font-semibold mb-4 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-primary dark:text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  Connect With Us
                </p>
                <div className="flex space-x-3">
                  {[
                    { name: 'twitter', icon: 'M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z' },
                    { name: 'linkedin', icon: 'M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z' },
                    { name: 'github', icon: 'M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22' },
                    { name: 'facebook', icon: 'M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z' }
                  ].map(platform => (
                    <a
                      key={platform.name}
                      href={`https://${platform.name}.com/meetingtz`}
                      className="w-10 h-10 rounded-full flex items-center justify-center bg-background dark:bg-background-dark text-text-secondary dark:text-text-secondary-dark hover:bg-primary/5 dark:hover:bg-primary-light/5 hover:text-primary dark:hover:text-primary-light transition-colors duration-200"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="sr-only">{platform.name}</span>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={platform.icon} />
                      </svg>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Contact form */}
          <div className="lg:col-span-3">
            <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card border border-border/30 dark:border-border-dark/30">
              <h3 className="text-xl font-display font-semibold mb-6 text-text-primary dark:text-text-primary-dark">Send Us a Message</h3>
              
              {submitSuccess && (
                <div className="mb-6 bg-success/10 dark:bg-success-dark/10 border border-success/30 dark:border-success-dark/30 text-success dark:text-success-dark rounded-md p-4 flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="font-medium">Message sent successfully!</p>
                    <p className="text-sm mt-1">We'll get back to you as soon as possible.</p>
                  </div>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-text-primary dark:text-text-primary-dark mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full rounded-md border-border dark:border-border-dark p-3 bg-background dark:bg-background-dark focus:border-primary dark:focus:border-primary-light focus:ring-1 focus:ring-primary dark:focus:ring-primary-light transition-colors duration-200"
                      placeholder="John Smith"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-text-primary dark:text-text-primary-dark mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full rounded-md border-border dark:border-border-dark p-3 bg-background dark:bg-background-dark focus:border-primary dark:focus:border-primary-light focus:ring-1 focus:ring-primary dark:focus:ring-primary-light transition-colors duration-200"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
                
                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-text-primary dark:text-text-primary-dark mb-1">
                    Subject
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full rounded-md border-border dark:border-border-dark p-3 bg-background dark:bg-background-dark focus:border-primary dark:focus:border-primary-light focus:ring-1 focus:ring-primary dark:focus:ring-primary-light transition-colors duration-200 text-text-primary dark:text-text-primary-dark"
                  >
                    <option value="" className="bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark">Please select a subject</option>
                    <option value="general" className="bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark">General Inquiry</option>
                    <option value="support" className="bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark">Technical Support</option>
                    <option value="billing" className="bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark">Billing Question</option>
                    <option value="feature" className="bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark">Feature Request</option>
                    <option value="feedback" className="bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark">Feedback</option>
                  </select>
                </div>
                
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-text-primary dark:text-text-primary-dark mb-1">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    required
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full rounded-md border-border dark:border-border-dark p-3 bg-background dark:bg-background-dark focus:border-primary dark:focus:border-primary-light focus:ring-1 focus:ring-primary dark:focus:ring-primary-light transition-colors duration-200"
                    placeholder="How can we help you?"
                  ></textarea>
                </div>
                
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`px-6 py-3 bg-primary dark:bg-primary-dark text-white font-medium rounded-md hover:bg-primary-light dark:hover:bg-primary-light transition-colors duration-200 flex items-center ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sending...
                      </>
                    ) : (
                      'Send Message'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
        
        {/* FAQ Section */}
        <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card border border-border/30 dark:border-border-dark/30 mb-8">
          <h3 className="text-xl font-display font-semibold mb-6 text-text-primary dark:text-text-primary-dark">Frequently Asked Questions</h3>
          
          <div className="space-y-6">
            {[
              {
                question: "What is Meeting Time Zone Visualizer?",
                answer: "Meeting Time Zone Visualizer is a web application that helps teams coordinate meetings across different time zones with a visual interface that makes it easy to find optimal meeting times."
              },
              {
                question: "Is there a free version available?",
                answer: "Yes, we offer a Basic plan that is completely free and includes core time zone visualization features. Our Pro plan offers additional features like unlimited saved configurations and team sharing."
              },
              {
                question: "How do I get support if I have a technical issue?",
                answer: "You can contact our support team via this contact form or by emailing support@meetingtz.app. We aim to respond to all inquiries within 24 business hours."
              },
              {
                question: "Can I suggest new features?",
                answer: "Absolutely! We love hearing from our users. You can suggest features via our contact form or by emailing ideas@meetingtz.app."
              }
            ].map((faq, index) => (
              <div key={index} className="border-b border-border dark:border-border-dark last:border-0 pb-6 last:pb-0">
                <h4 className="text-lg font-medium mb-2 text-text-primary dark:text-text-primary-dark">{faq.question}</h4>
                <p className="text-text-secondary dark:text-text-secondary-dark">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContactPage
