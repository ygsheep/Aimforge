/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Stitch Design System - AimForge
        surface: {
          DEFAULT: '#131312',
          dim: '#131312',
          bright: '#393937',
          'container-lowest': '#0e0e0d',
          'container-low': '#1c1c1a',
          'container': '#20201e',
          'container-high': '#2a2a28',
          'container-highest': '#353533',
          secondary: '#30302E',
          tertiary: '#363432',
        },
        primary: {
          DEFAULT: '#ffb59e',
          hover: '#ffb59e',
          container: '#d97757',
          'on-primary': '#5c1902',
          'on-primary-container': '#541400',
          fixed: '#ffdbd0',
          'fixed-dim': '#ffb59e',
          'on-fixed': '#390b00',
          'on-fixed-variant': '#7a2f15',
        },
        secondary: {
          DEFAULT: '#b9c7df',
          container: '#3c4a5e',
          'on-secondary': '#233144',
          'on-secondary-container': '#abb9d1',
          fixed: '#d5e3fc',
          'fixed-dim': '#b9c7df',
          'on-fixed': '#0d1c2e',
          'on-fixed-variant': '#3a485b',
        },
        tertiary: {
          DEFAULT: '#61dac1',
          container: '#16a48d',
          'on-tertiary': '#00382e',
          'on-tertiary-container': '#003129',
          fixed: '#80f7dc',
          'fixed-dim': '#61dac1',
          'on-fixed': '#00201a',
          'on-fixed-variant': '#005144',
        },
        error: {
          DEFAULT: '#ffb4ab',
          container: '#93000a',
          'on-error': '#690005',
          'on-error-container': '#ffdad6',
        },
        on: {
          surface: '#e5e2df',
          'surface-variant': '#dbc1b9',
        },
        inverse: {
          surface: '#e5e2df',
          'on-surface': '#31302e',
          primary: '#99462a',
        },
        outline: {
          DEFAULT: '#a38c85',
          variant: '#55433d',
        },
        // Annotation 专用颜色
        annotation: {
          person: '#4A90D9',
          radar: '#4CAF50',
          enemy: '#E53935',
          item: '#FFC107',
        },
        // 简化别名
        border: '#3D3B39',
        'on-surface': '#e5e2df',
        'on-surface-muted': '#A39E9A',
        'surface-tint': '#ffb59e',
      },
      fontFamily: {
        // Stitch Design System Typography
        headline: ['Hanken Grotesk', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        'headline-xl': ['24px', { lineHeight: '32px', fontWeight: '600' }],
        'headline-lg': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'headline-md': ['16px', { lineHeight: '24px', fontWeight: '600' }],
        'body-md': ['16px', { lineHeight: '26px', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '22px', fontWeight: '400' }],
        'body-xs': ['12px', { lineHeight: '18px', fontWeight: '400' }],
        'mono': ['13px', { lineHeight: '20px', fontWeight: '400' }],
        'label-caps': ['11px', { lineHeight: '16px', fontWeight: '700', letterSpacing: '0.05em' }],
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        'panel-width': '280px',
        'gutter': '12px',
      },
      borderRadius: {
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
      },
      boxShadow: {
        // 扁平化设计，使用 tonal layering 而非阴影
        'panel': '0 0 0 1px #3D3B39',
        'elevated': '0 0 0 1px #3D3B39, 0 2px 8px rgba(0,0,0,0.3)',
      },
    },
  },
  plugins: [],
}