/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#0F2557", // Darker corporate blue
          dark: "#102C60", // Dark mode variant
          light: "#2563EB", // Lighter blue for accents
        },
        secondary: "#0F766E", // Teal
        accent: "#4F46E5", // Indigo
        background: {
          DEFAULT: "#F8FAFC", // Off-White
          dark: "#0F172A", // Dark blue-gray for dark mode
        },
        card: {
          DEFAULT: "#FFFFFF", // White
          dark: "#1E293B", // Dark blue-gray for dark mode
        },
        text: {
          primary: {
            DEFAULT: "#0F172A", // Near Black
            dark: "#F1F5F9", // Light gray for dark mode
          },
          secondary: {
            DEFAULT: "#475569", // Slate
            dark: "#94A3B8", // Light slate for dark mode
          },
        },
        border: {
          DEFAULT: "#E2E8F0", // Light Gray
          dark: "#334155", // Dark border for dark mode
        },
        success: {
          DEFAULT: "#10B981", // Emerald
          dark: "#34C759", // Dark emerald for dark mode
        },
        warning: {
          DEFAULT: "#F59E0B", // Amber
          dark: "#F97316", // Dark amber for dark mode
        },
        error: {
          DEFAULT: "#EF4444", // Red
          dark: "#EF4444", // Red for dark mode
        },
        // Timezone visualization colors
        "working-hours": {
          DEFAULT: "#DBEAFE", // Light Blue
          dark: "#4F46E5", // Indigo for dark mode
        },
        "overlap": {
          DEFAULT: "#A7F3D0", // Mint
          dark: "#8BC34A", // Dark mint for dark mode
        },
        "current-time": {
          DEFAULT: "#4F46E5", // Indigo
          dark: "#4F46E5", // Indigo for dark mode
        },
        "night-hours": {
          DEFAULT: "#1E293B", // Dark Blue-Gray
          dark: "#1E293B", // Dark blue-gray for dark mode
        },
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
        'slide-in': 'slide-in 0.5s ease-out',
        'float': 'float 8s ease-in-out infinite',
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
        'slide-in': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'width-change': {
          '0%': { width: '30px' },
          '50%': { width: '120px' },
          '100%': { width: '30px' },
        },
        'height-pulse': {
          '0%': { height: '10px' },
          '50%': { height: '20px' },
          '100%': { height: '10px' },
        },
        'grow': {
          '0%': { transform: 'scaleX(0.8)', opacity: '0.7' },
          '50%': { transform: 'scaleX(1.2)', opacity: '1' },
          '100%': { transform: 'scaleX(0.8)', opacity: '0.7' },
        },
        'float': {
          '0%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-15px)' },
          '100%': { transform: 'translateY(0px)' },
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
