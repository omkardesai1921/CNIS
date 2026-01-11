import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { initDB } from './services/indexedDB';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Scanner from './pages/Scanner';
import VulnerabilityDashboard from './pages/VulnerabilityDashboard';
import ChildrenList from './pages/ChildrenList';
import Reports from './pages/Reports';

// Styles
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// PWA Install Prompt Component
const PWAInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);

      // Show install prompt if not dismissed before
      const dismissed = localStorage.getItem('pwa-install-dismissed');
      if (!dismissed) {
        setShowPrompt(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log('PWA install outcome:', outcome);
      setDeferredPrompt(null);
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem('pwa-install-dismissed', 'true');
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="pwa-install-prompt">
      <div className="pwa-prompt-content">
        <div className="pwa-icon">📱</div>
        <div className="pwa-text">
          <h4>Install CNIS App</h4>
          <p>Install this app on your device for offline access</p>
          <p className="marathi">ऑफलाइन वापरासाठी हे ॲप इंस्टॉल करा</p>
        </div>
        <div className="pwa-actions">
          <button className="pwa-install-btn" onClick={handleInstall}>
            Install / इंस्टॉल करा
          </button>
          <button className="pwa-dismiss-btn" onClick={handleDismiss}>
            Not Now
          </button>
        </div>
      </div>
    </div>
  );
};

// Offline Indicator
const OfflineIndicator = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="offline-indicator">
      <span>📴 You are offline / तुम्ही ऑफलाइन आहात</span>
    </div>
  );
};

// Main App Component
function App() {
  const [dbReady, setDbReady] = useState(false);

  // Initialize IndexedDB
  useEffect(() => {
    const initializeDB = async () => {
      try {
        await initDB();
        setDbReady(true);
        console.log('IndexedDB initialized');
      } catch (error) {
        console.error('Failed to initialize IndexedDB:', error);
        setDbReady(true); // Continue anyway
      }
    };

    initializeDB();
  }, []);

  // Register service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
          .then((registration) => {
            console.log('SW registered:', registration.scope);
          })
          .catch((error) => {
            console.log('SW registration failed:', error);
          });
      });
    }
  }, []);

  if (!dbReady) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Initializing...</p>
      </div>
    );
  }

  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <OfflineIndicator />
          <PWAInstallPrompt />

          <Routes>
            <Route path="/login" element={<Login />} />

            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />

            <Route path="/scan" element={
              <ProtectedRoute>
                <Scanner />
              </ProtectedRoute>
            } />

            <Route path="/vulnerability" element={
              <ProtectedRoute>
                <VulnerabilityDashboard />
              </ProtectedRoute>
            } />

            <Route path="/children" element={
              <ProtectedRoute>
                <ChildrenList />
              </ProtectedRoute>
            } />

            <Route path="/reports" element={
              <ProtectedRoute>
                <Reports />
              </ProtectedRoute>
            } />

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
