import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import TermosCondicoes from '../src/pages/TermosCondicoes' 


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TermosCondicoes />

  </StrictMode>,
)
