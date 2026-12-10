import React, { Component } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './site/shared.css';
import './site/portfolio.css';

class SiteErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return <main className="container route-message">
      <h1>Falha ao carregar o portfólio</h1>
      <p>Tente carregar a página novamente.</p>
      <button className="primary-btn" type="button" onClick={() => window.location.reload()}>Recarregar</button>
    </main>;
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode><SiteErrorBoundary><App /></SiteErrorBoundary></React.StrictMode>,
);
