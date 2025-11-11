
import React from 'react';
import ReactDOM from 'react-dom/client';
// FIX: Corrected import path. The error was due to App.tsx not being a valid module because its content was missing.
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);