import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'vazirmatn/Vazirmatn-font-face.css' // فونت فارسی وزیرمتن (آفلاین، از node_modules)
import './styles/global.css' // تم و رنگ‌های برند
import App from './App.jsx'

// ری‌اکت محتوای کامپوننت App را داخل <div id="root"> در index.html تزریق می‌کند
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
