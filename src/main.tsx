/**
 * StudyMate AI - Application Entry Point
 *
 * This is the first file that runs when the app loads.
 * It renders the root App component inside the #root div (see index.html).
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import LoadingScreen from './components/ui/LoadingScreen'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element not found')
}

const root = createRoot(rootElement)

root.render(
  <StrictMode>
    <LoadingScreen />
  </StrictMode>
)

root.render(
  <StrictMode>
    <App />
  </StrictMode>
)
