import React from 'react'
import ReactDOM from 'react-dom/client'
// THIS IS THE COMPONENT YOU ARE MISSING
import { BrowserRouter } from 'react-router-dom' 
// Fix: Use root-relative paths
import App from '/src/App.jsx'
import '/src/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* THIS WRAPPER IS THE FIX. 
      It provides the "context" that <Routes> (inside App.jsx) needs.
    */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)

