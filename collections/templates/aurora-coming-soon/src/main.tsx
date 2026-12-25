import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts.ts'
import './index.css'
import Soon from './pages/Soon.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Soon />
  </StrictMode>,
)
