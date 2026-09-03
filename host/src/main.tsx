import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { sharedStore } from '@mfe/shared';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={sharedStore}>
      <App />
    </Provider>
  </React.StrictMode>
);
