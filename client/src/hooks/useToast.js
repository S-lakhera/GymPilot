import { useContext } from 'react';
import { ToastContext } from '../context/ToastContext.jsx';

/**
 * Custom hook to access the global toast notification system.
 * Provides `showToast(...)`, `dismissToast(id)`, and semantic `toast.{success,error,warning,info}` helpers.
 *
 * @returns {{
 *   showToast: Function,
 *   dismissToast: Function,
 *   toast: { success: Function, error: Function, warning: Function, info: Function }
 * }}
 */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export default useToast;

