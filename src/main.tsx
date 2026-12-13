import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './style.css'
import { App } from './App'

if (
  import.meta.env.PROD &&
  location.protocol !== 'file:' &&
  document.querySelector('link[rel=manifest]') &&
  'serviceWorker' in navigator
)
  void navigator.serviceWorker.register('./sw.js').catch(() => {
    /* Private windows may block offline cache. The app still runs online. */
  })
createRoot(document.getElementById('root')!).render(<App />)
