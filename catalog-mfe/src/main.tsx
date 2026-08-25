import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { ensureCartSessionCookie, getSharedStore } from '@mfe-ecommerce/shared';
import CatalogApp from './App';

ensureCartSessionCookie();
const store = getSharedStore();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <CatalogApp />
    </Provider>
  </React.StrictMode>,
);
