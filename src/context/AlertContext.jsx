import React, { createContext, useContext, useState, lazy, Suspense } from 'react';

const AlertContainer = lazy(() => import('../components/popups/AlertContainer'));

const AlertContext = createContext();

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};

export const AlertProvider = ({ children }) => {
  const [alerts, setAlerts] = useState([]);

  const showAlert = (type, message, duration = 5000) => {
    const id = Date.now();
    setAlerts(prev => [...prev, { id, type, message }]);
    
    if (duration > 0) {
      setTimeout(() => {
        removeAlert(id);
      }, duration);
    }
  };

  const removeAlert = (id) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  const showSuccess = (message, duration) => showAlert('success', message, duration);
  const showError = (message, duration) => showAlert('error', message, duration);
  const showWarning = (message, duration) => showAlert('warning', message, duration);

  const value = {
    showAlert,
    showSuccess,
    showError,
    showWarning,
    removeAlert
  };

  return (
    <AlertContext.Provider value={value}>
      {children}

      {alerts.length > 0 && (
        <Suspense fallback={null}>
          <AlertContainer alerts={alerts} removeAlert={removeAlert} />
        </Suspense>
      )}
    </AlertContext.Provider>
  );
};

export default AlertContext;