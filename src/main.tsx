import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { worker } from './api/browser'
import App from './App'
import './index.css'

async function boot() {
  // Start MSW mock service worker before rendering
  await worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
  })

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}

boot()
