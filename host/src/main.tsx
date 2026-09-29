import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ensureCartSessionCookie, getSharedStore, setCurrency, getCurrency } from '@mfe-ecommerce/shared';
import { AppShell } from './AppShell';
import './styles.css';

ensureCartSessionCookie();
// Ensure default currency cookie exists for demo
setCurrency(getCurrency());

const store = getSharedStore();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
);
