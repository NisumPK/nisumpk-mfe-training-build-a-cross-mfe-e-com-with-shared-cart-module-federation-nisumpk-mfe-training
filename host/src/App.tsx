import React, { useState, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import ToastNotification from './components/ToastNotification';
import ToolboxInspector from './components/ToolboxInspector';

// Lazy loaded federated remotes
const RemoteCatalog = lazy(() => import('catalog/Catalog'));
const RemoteCart = lazy(() => import('cart/Cart'));

const LoadingFallback: React.FC<{ name: string }> = ({ name }) => (
  <div className="remote-loading" data-testid={`loading-${name}`}>
    <div className="spinner" />
    <div>Loading Remote: <strong>{name}</strong> via Module Federation...</div>
  </div>
);

const AppContent: React.FC = () => {
  const navigate = useNavigate();
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);

  return (
    <div className="app-shell">
      <Header
        onToggleInspector={() => setIsInspectorOpen((prev) => !prev)}
        isInspectorOpen={isInspectorOpen}
      />

      <main className="shell-main">
        <Routes>
          <Route
            path="/"
            element={
              <ErrorBoundary mfeName="catalog/Catalog" fallbackPort={5001}>
                <Suspense fallback={<LoadingFallback name="Catalog MFE" />}>
                  <RemoteCatalog />
                </Suspense>
              </ErrorBoundary>
            }
          />
          <Route
            path="/catalog"
            element={
              <ErrorBoundary mfeName="catalog/Catalog" fallbackPort={5001}>
                <Suspense fallback={<LoadingFallback name="Catalog MFE" />}>
                  <RemoteCatalog />
                </Suspense>
              </ErrorBoundary>
            }
          />
          <Route
            path="/cart"
            element={
              <ErrorBoundary mfeName="cart/Cart" fallbackPort={5002}>
                <Suspense fallback={<LoadingFallback name="Cart MFE" />}>
                  <RemoteCart onNavigateToCatalog={() => navigate('/catalog')} />
                </Suspense>
              </ErrorBoundary>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />

      {/* Decoupled Cross-MFE Toast Notifications */}
      <ToastNotification />

      {/* Live Data-Sharing Toolbox Inspector Dock */}
      <ToolboxInspector
        isOpen={isInspectorOpen}
        onToggle={() => setIsInspectorOpen((prev) => !prev)}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default App;
