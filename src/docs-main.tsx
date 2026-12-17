import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { Docs } from './components/Docs'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Sections'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Navbar current="/docs/" />
    <main>
      <Docs />
    </main>
    <Footer />
  </StrictMode>,
)
