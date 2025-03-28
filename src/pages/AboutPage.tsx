import React, { useEffect } from 'react';

const AboutPage: React.FC = () => {
  // Scroll to top when the component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      {/* Page header with background */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white p-12 rounded-card mb-12 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-white opacity-10 rounded-full"></div>
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-accent opacity-10 rounded-full"></div>
        
        {/* Header content */}
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">About Us</h1>
          <p className="text-white/90 max-w-3xl">Learn about our mission to simplify time zone coordination for global teams and businesses.</p>
        </div>
      </div>
      
      {/* Main content */}
      <div className="bg-card p-8 rounded-card shadow-card border border-border/30 mb-10">
        <div className="prose prose-lg max-w-none">
          <h2>Our Mission</h2>
          <p>
            At Meeting Timezone Visualizer, we're committed to solving one of the most common challenges in global business: 
            finding the perfect time for meetings across different time zones. Born from our own frustrations with time zone 
            calculations, our platform provides an intuitive, visual way to coordinate schedules internationally.
          </p>
          
          <h2>Our Story</h2>
          <p>
            Founded in 2023, our journey began when a team of developers spread across three continents struggled to find 
            suitable meeting times that didn't require someone to join at 3 AM. What started as an internal tool quickly 
            evolved into a full-featured platform as we realized how many other organizations faced the same challenge.
          </p>
          
          <div className="my-8 bg-background/50 p-6 rounded-md border-l-4 border-primary">
            <blockquote className="font-display text-lg text-text-primary italic">
              "Time should connect teams, not separate them. Our goal is to make global collaboration as 
              seamless as working in the same room."
            </blockquote>
            <p className="text-right mt-4 text-text-secondary">— Alex Chen, Founder</p>
          </div>
          
          <h2>Our Approach</h2>
          <p>
            We believe that effective collaboration tools should be both powerful and simple. Our visualization-first 
            approach makes it instantly clear when team members are available, when working hours overlap, and which 
            times are optimal for everyone involved.
          </p>
          
          <p>
            By focusing on user experience and clean design, we've created a tool that people actually enjoy using, 
            eliminating the headaches typically associated with international scheduling.
          </p>
          
          <h2>Our Team</h2>
          <p>
            We're a diverse team of developers, designers, and business professionals spread across North America, 
            Europe, and Asia. Our distributed nature gives us firsthand experience with the challenges our users face, 
            making us uniquely qualified to solve them.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-8">
            <div className="text-center">
              <div className="w-24 h-24 bg-primary/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-primary text-2xl font-bold">AC</span>
              </div>
              <h3 className="font-semibold">Alex Chen</h3>
              <p className="text-text-secondary">Founder & CEO</p>
            </div>
            <div className="text-center">
              <div className="w-24 h-24 bg-secondary/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-secondary text-2xl font-bold">MS</span>
              </div>
              <h3 className="font-semibold">Maria Sandoval</h3>
              <p className="text-text-secondary">Lead Developer</p>
            </div>
            <div className="text-center">
              <div className="w-24 h-24 bg-accent/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-accent text-2xl font-bold">JL</span>
              </div>
              <h3 className="font-semibold">James Lee</h3>
              <p className="text-text-secondary">UX Designer</p>
            </div>
          </div>
          
          <h2>Looking Forward</h2>
          <p>
            We're constantly improving our platform based on user feedback and emerging technologies. Our roadmap includes 
            advanced customization options, integration with more calendar systems, and AI-powered scheduling recommendations.
          </p>
          
          <p>
            Thank you for joining us on this journey to make global collaboration easier and more productive for everyone.
          </p>
        </div>
      </div>
      
      {/* CTA section */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-8 rounded-card text-center">
        <h2 className="text-2xl font-display font-semibold mb-4 text-text-primary">Ready to Get Started?</h2>
        <p className="text-text-secondary mb-6">Experience the simplicity of visual timezone coordination.</p>
        <a 
          href="/" 
          className="inline-block px-8 py-3 bg-primary text-white font-semibold rounded-card hover:bg-primary-light transition-colors duration-200 shadow-lg"
        >
          Try it Free
        </a>
      </div>
    </div>
  );
};

export default AboutPage;
