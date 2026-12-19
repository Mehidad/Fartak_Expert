import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// پلاگین react: تبدیل JSX
// پلاگین tailwindcss: پردازش کلاس‌های Tailwind نسخه ۴
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
