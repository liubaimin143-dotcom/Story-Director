import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

/* 设计系统必须最先导入 */
import './styles/design-system.css'

import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
