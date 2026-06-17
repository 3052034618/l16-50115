/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
      },
    },
    extend: {
      colors: {
        primary: {
          50: '#FFF7F2',
          100: '#FFE8D9',
          200: '#FFCFB3',
          300: '#FFB080',
          400: '#FF8F4D',
          500: '#FF6B35',
          600: '#E85020',
          700: '#BF3E17',
          800: '#8C2E10',
          900: '#5A1E0A',
        },
        secondary: {
          50: '#EFFBF9',
          100: '#D1F3EF',
          200: '#A3E7DF',
          300: '#6ED6CB',
          400: '#4AC7BA',
          500: '#2EC4B6',
          600: '#1E9E92',
          700: '#177A70',
          800: '#115852',
          900: '#0B3936',
        },
        warm: {
          50: '#FAFAF7',
          100: '#F5F5F0',
          200: '#E8E7DE',
          300: '#D4D2C5',
          400: '#B5B2A2',
          500: '#9B9B9B',
          600: '#6E6E6E',
          700: '#4A4A4A',
          800: '#2E2E2E',
          900: '#1A1A1A',
        },
      },
      fontFamily: {
        display: ['"Noto Serif SC"', 'serif'],
        sans: ['"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 24px -8px rgba(26, 26, 26, 0.12)',
        hover: '0 12px 36px -12px rgba(255, 107, 53, 0.25)',
        soft: '0 2px 12px -4px rgba(26, 26, 26, 0.08)',
      },
      borderRadius: {
        'xl2': '14px',
        '3xl': '20px',
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'pulse-soft': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 2s linear infinite',
        'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
};
