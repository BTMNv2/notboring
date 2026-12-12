import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles.css'
import { Maszyna } from '../components/Maszyna'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Maszyna />
  </StrictMode>
)
