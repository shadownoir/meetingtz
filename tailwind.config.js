/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1E40AF", // Royal Blue
          light: "#3B82F6", // Bright Blue
        },
        secondary: "#0F766E", // Teal
        accent: "#4F46E5", // Indigo
        background: "#F8FAFC", // Off-White
        card: "#FFFFFF", // White
        text: {
          primary: "#0F172A", // Near Black
          secondary: "#475569", // Slate
        },
        border: "#E2E8F0", // Light Gray
        success: "#10B981", // Emerald
        warning: "#F59E0B", // Amber
        error: "#EF4444", // Red
        // Timezone visualization colors
        "working-hours": "#DBEAFE", // Light Blue
        "overlap": "#A7F3D0", // Mint
        "current-time": "#4F46E5", // Indigo
        "night-hours": "#1E293B", // Dark Blue-Gray
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Spectral', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1)',
        'card-hover': '0 4px 6px rgba(0, 0, 0, 0.05), 0 10px 15px rgba(0, 0, 0, 0.1)',
      },
      borderRadius: {
        'card': '0.5rem',
      },
      animation: {
        'pulse-subtle': 'pulse-subtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fade-in 0.7s ease-in-out forwards',
        'fade-in-up': 'fade-in-up 0.8s ease-out forwards',
        'pulse': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        'pulse-subtle': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.85 },
        },
        'fade-in': {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        'fade-in-up': {
          '0%': { 
            opacity: 0,
            transform: 'translateY(20px)'
          },
          '100%': { 
            opacity: 1,
            transform: 'translateY(0)'
          },
        },
        'pulse': {
          '0%, 100%': { 
            opacity: 0.6, 
            transform: 'scale(1)' 
          },
          '50%': { 
            opacity: 0.3, 
            transform: 'scale(1.05)' 
          },
        },
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: '65ch',
            color: '#0F172A',
            lineHeight: 1.6,
            letterSpacing: '-0.01em',
            h1: {
              fontSize: '2rem',
              fontWeight: 700,
              letterSpacing: '-0.025em',
              lineHeight: 1.2,
            },
            h2: {
              fontSize: '1.5rem',
              fontWeight: 600,
              letterSpacing: '-0.025em',
              lineHeight: 1.3,
            },
            h3: {
              fontSize: '1.25rem',
              fontWeight: 600,
              letterSpacing: '-0.025em',
              lineHeight: 1.4,
            },
            'a': {
              color: '#1E40AF',
              textDecoration: 'none',
            },
            'a:hover': {
              textDecoration: 'underline',
              textUnderlineOffset: '2px',
            },
          },
        },
      },
    },
  },
  plugins: [],
}
