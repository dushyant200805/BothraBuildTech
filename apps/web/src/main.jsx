import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import 'aos/dist/aos.css'
import 'lenis/dist/lenis.css'
import './styles/variables.css'
import './styles/global.css'
import './styles/custom.css'
import './styles/animations.css'

if (typeof window !== 'undefined') {
  try {
    if (!localStorage.getItem('bothra_ls_purged_v1')) {
      [
        'bothra_admin_pages',
        'bothra_admin_projects',
        'bothra_admin_assets',
        'bothra_admin_testimonials',
        'bothra_admin_faqs',
        'bothra_admin_businesses',
        'bothra_admin_media',
        'bothra_admin_menus',
        'bothra_site_branding',
        'bothra_site_settings',
        'bothra_cms_cache',
      ].forEach((k) => localStorage.removeItem(k));
      localStorage.setItem('bothra_ls_purged_v1', '1');
    }
  } catch {}
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
