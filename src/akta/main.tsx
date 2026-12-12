import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles.css'
import { Akta } from '../components/Akta'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Akta />
  </StrictMode>
)
