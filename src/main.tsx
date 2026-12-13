import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './style.css'
import { App } from './App'

if (import.meta.env.PROD && location.protocol !== 'file:' && 'serviceWorker' in navigator)
  void navigator.serviceWorker.register('./sw.js')
createRoot(document.getElementById('root')!).render(<App />)
