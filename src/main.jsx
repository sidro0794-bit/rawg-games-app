import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/global.css';
import './styles/cards.css';
import './styles/detail.css';
import './styles/search.css';

// Punto de entrada: monta <App /> en el <div id="root"> de index.html.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
