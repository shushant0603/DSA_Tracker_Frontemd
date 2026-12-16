import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { listenForInstallPrompt } from './services/pwa.js'
import DSA from './components/DSA.jsx'
import Konvajs from './components/Konvajs.jsx'

listenForInstallPrompt()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    {/* <DSA/> */}
    {/* <Konvajs/> */}
  </React.StrictMode>,
)