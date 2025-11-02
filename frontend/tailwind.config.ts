import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#377DFF',
        background: '#F8FAFC',
        sidebar: '#FFFFFF',
        text: {
          primary: '#1E293B',
          secondary: '#64748B',
        },
        border: '#E2E8F0',
        status: {
          todo: '#CBD5E1',
          inprogress: '#FACC15',
          review: '#F43F5E',
          done: '#10B981',
        },
      },
      borderRadius: {
        xl: '1rem',
      },
      boxShadow: {
        card: '0 4px 10px rgba(0,0,0,0.05)',
      },
    },
  },
  plugins: [],
};

export default config;