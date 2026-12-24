// cache-bust: 2026-07-31-v3
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import './i18n';

function normalizeAdminHash() {
  const { hash, pathname, search } = window.location;
  if (hash === '#Admin' || hash.startsWith('#Admin/')) {
    const normalizedHash = '#/' + hash.slice(1);
    window.history.replaceState(null, '', pathname + search + normalizedHash);
  }
}

normalizeAdminHash();
window.addEventListener('hashchange', normalizeAdminHash);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
