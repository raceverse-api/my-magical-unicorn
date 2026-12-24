import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import '@/styles/app.css';
import '@/styles/family-foundation.css';
import '@/styles/family-minigames.css';

// Register Service Worker with relative scope so GitHub Pages subpath (/my-magical-unicorn/) works cleanly
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
      // Best-effort offline registration
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
