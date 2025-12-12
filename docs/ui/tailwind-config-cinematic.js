/**
 * Tailwind CSS Configuration Snippet for Dark Cinematic Theme
 * 
 * Add this to your tailwind.config.js or extend existing config
 */

module.exports = {
  theme: {
    extend: {
      colors: {
        // Dark cinematic palette
        'bg-primary': '#0A0A0A',
        'bg-secondary': '#0F0F10',
        'bg-elevated': '#141416',
        'surface-card': 'rgba(255, 255, 255, 0.03)',
        'surface-card-hover': 'rgba(255, 255, 255, 0.05)',
        'surface-card-active': 'rgba(255, 255, 255, 0.08)',
        'border-default': 'rgba(255, 255, 255, 0.08)',
        'border-hover': 'rgba(255, 255, 255, 0.12)',
        'border-focus': 'rgba(59, 164, 255, 0.4)',
        'text-primary': '#FFFFFF',
        'text-secondary': '#B9C2C9',
        'text-tertiary': '#6B7280',
        'text-disabled': '#4B5563',
        'accent-primary': '#3BA4FF',
        'accent-secondary': '#0EA5A4',
        'accent-glow': 'rgba(59, 164, 255, 0.3)',
        'status-success': '#10B981',
        'status-warning': '#F59E0B',
        'status-error': '#EF4444',
        'status-info': '#3BA4FF',
      },
      fontFamily: {
        sans: ["'Inter'", "'Geist'", 'system-ui', '-apple-system', 'sans-serif'],
        mono: ["'Geist Mono'", "'Space Mono'", "'Fira Code'", 'monospace'],
      },
      fontSize: {
        'hero': ['clamp(3rem, 8vw, 6rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'h1': ['clamp(2rem, 5vw, 3.5rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'h2': ['clamp(1.5rem, 4vw, 2.5rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'h3': ['clamp(1.25rem, 3vw, 1.875rem)', { lineHeight: '1.2' }],
      },
      boxShadow: {
        'glow': '0 0 20px rgba(59, 164, 255, 0.3)',
        'glow-strong': '0 0 40px rgba(59, 164, 255, 0.5)',
        'card': '0 10px 30px rgba(0, 0, 0, 0.35)',
        'elevated': '0 20px 60px rgba(0, 0, 0, 0.45)',
      },
      backdropBlur: {
        'glass': '12px',
      },
      borderRadius: {
        'card': '1rem',
        'card-lg': '1.5rem',
      },
      animation: {
        'fade-in': 'fadeIn 250ms ease-out',
        'slide-up': 'slideUp 300ms ease-out',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(59, 164, 255, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(59, 164, 255, 0.5)' },
        },
      },
    },
  },
  plugins: [
    // Add any Tailwind plugins you need
    // e.g., @tailwindcss/forms, @tailwindcss/typography
  ],
};

/**
 * Usage Examples:
 * 
 * Background: bg-bg-primary
 * Card: bg-surface-card border border-border-default
 * Text: text-text-primary
 * Accent: text-accent-primary
 * Glow effect: shadow-glow
 * 
 * Hero heading:
 * <h1 className="text-hero font-light text-text-primary">
 */

