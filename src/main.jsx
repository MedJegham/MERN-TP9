import React from 'react';
import ReactDOM from 'react-dom/client';
// QUAND DECLARER BrowserRouter ? Une seule fois a la racine de l'application.
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Provider au sommet : sinon "could not find react-redux context value" */}
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
