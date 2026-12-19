import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { LanguageProvider } from './lib/i18n'
import { AuthProvider } from './lib/auth'
import { SettingsProvider } from './lib/settings'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <LanguageProvider>
        <SettingsProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </SettingsProvider>
      </LanguageProvider>
    </HashRouter>
  </React.StrictMode>,
)

// Register service worker for PWA (optional install/offline shell support).
// Safe on modern browsers; ignored where unsupported.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`
    navigator.serviceWorker.register(swUrl).catch((err) => {
      console.warn('Service worker registration failed:', err)
    })
  })
}
