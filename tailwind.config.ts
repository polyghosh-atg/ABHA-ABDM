/** @type {import('tailwindcss').Config} */
// Palette extracted from the live ABDM / Arogya Setu stylesheet
// (abdm.gov.in/static/css/main.*.css) — brand navy #264488, accent orange #ff7a18.
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // ABDM loads Roboto
        sans: ['Roboto', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        // --primary / --bg-blue-gray / --bg-primary-gray : #264488
        brand: {
          50: '#eef1f8',
          100: '#dbe1f0',
          200: '#bcc7e3',
          300: '#8fa3d0',
          400: '#5f7aba',
          500: '#3c5ba3',
          600: '#264488', // ABDM primary
          700: '#1b346e', // --primary-button / --primary-one
          800: '#162a61', // --bg-secondary
          900: '#13234a',
          950: '#0c1530',
        },
        // --accent : #ff7a18  ·  --secondary-title : #c2551e
        accent: {
          50: '#fff5ed',
          100: '#ffe8d5',
          200: '#ffcfa8',
          300: '#ffae70',
          400: '#ff8e3d',
          500: '#ff7a18', // ABDM accent
          600: '#e27017', // .arogya-form-submit-btn
          700: '#c2551e', // --secondary-title / --color-secondary
          800: '#9c4319',
          900: '#7d3719',
        },
        // --abdm-white / --bg-primary / --card-border family
        mist: {
          50: '#f7f8fc',
          100: '#eaeef7', // --abdm-white
          200: '#e9ecf3', // --bg-primary / --card-border
          300: '#d5d5e8',
          400: '#b9c0d6',
          500: '#8b95b4',
          600: '#5c6688',
          700: '#3f3d56', // --microsite-resource-title
        },
        // --gray-text / --grey-text-2 / --default-list-color
        ink: {
          400: '#9a9a9a', // --card-label
          500: '#676767', // --default-list-color
          600: '#525252', // --grey-text-2
          700: '#494957', // --gray-text
          800: '#3c3c3c', // --microsite-heading
          900: '#323232',
        },
        sky2: '#4586e0', // --success-card-title / --facility-header-link
        teal2: '#52a7c9',
      },
      boxShadow: {
        // .light-theme .card-shadow
        card: '0 3px 6px rgba(0,0,0,.078)',
        lift: '0 8px 24px -6px rgba(38,68,136,.22)',
        nav: '0 2px 12px rgba(0,0,0,.12)',
        inset: 'inset 0 1px 0 rgba(255,255,255,.25)',
      },
      backgroundImage: {
        // ABDM navbar gradient
        nav: 'linear-gradient(180deg,#264488,#385fb9 99%,#264488)',
        // ABDM feature-card gradient (navy -> rust)
        feature: 'linear-gradient(64deg,rgba(38,68,136,.08),rgba(199,89,34,.08))',
        // alternating ABDM card wash
        wash: 'linear-gradient(64deg,rgba(38,68,136,.08),rgba(199,89,34,.08))',
      },
      borderRadius: {
        // --bs-border-radius scale used by ABDM
        DEFAULT: '0.375rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '2rem',
      },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'none' } },
        pulse2: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.45' } },
      },
      animation: {
        'fade-up': 'fade-up .35s cubic-bezier(.16,1,.3,1) both',
        'pulse2': 'pulse2 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
