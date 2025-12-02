import React, { createContext, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ErrorAlert } from '../components/popups/ErrorAlert';
import { SuccessAlert } from '../components/popups/SuccessAlert';
import { WarningAlert } from '../components/popups/WarningAlert';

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
      
      {/* Alert Container */}
      <AnimatePresence mode="sync">
        {alerts.map((alert, index) => {
          const Component = 
            alert.type === 'error' ? ErrorAlert : 
            alert.type === 'warning' ? WarningAlert : 
            SuccessAlert;
          
          return (
            <motion.div
              key={alert.id}
              style={{ top: `${1 + index * 5.5}rem` }}
              className="fixed left-0 right-0 z-[9999]"
            >
              <Component
                message={alert.message}
                onClose={() => removeAlert(alert.id)}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </AlertContext.Provider>
  );
};

export default AlertContext;