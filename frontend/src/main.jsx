import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import TermosCondicoes from '../src/pages/TermosCondicoes' 
//import App from './App'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TermosCondicoes/>

  </StrictMode>,
)
