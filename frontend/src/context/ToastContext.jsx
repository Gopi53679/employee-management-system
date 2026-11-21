import React, { createContext, useContext, useState, useCallback } from 'react';
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from 'react-icons/fa';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const showToast = useCallback((message, type = 'success', duration = 4000) => {
        const id = Date.now() + Math.random().toString(36).substring(2, 9);
        const newToast = { id, message, type, duration };
        
        setToasts(prev => [...prev, newToast]);

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }
    }, [removeToast]);

    const getIcon = (type) => {
        switch (type) {
            case 'success':
                return <FaCheckCircle style={{ color: '#10b981', flexShrink: 0, fontSize: '1.1rem' }} />;
            case 'error':
                return <FaExclamationCircle style={{ color: '#ef4444', flexShrink: 0, fontSize: '1.1rem' }} />;
            case 'warning':
                return <FaExclamationCircle style={{ color: '#f59e0b', flexShrink: 0, fontSize: '1.1rem' }} />;
            default:
                return <FaInfoCircle style={{ color: '#0ea5e9', flexShrink: 0, fontSize: '1.1rem' }} />;
        }
    };

    const getBorderColor = (type) => {
        switch (type) {
            case 'success': return '#10b981';
            case 'error': return '#ef4444';
            case 'warning': return '#f59e0b';
            default: return '#0ea5e9';
        }
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {/* Fixed Toast Container positioned at RIGHT BOTTOM */}
            <div style={{
                position: 'fixed',
                bottom: '24px',
                right: '24px',
                zIndex: 99999,
                display: 'flex',
                flexDirection: 'column-reverse',
                gap: '12px',
                maxWidth: '420px',
                width: 'calc(100% - 48px)',
                pointerEvents: 'none'
            }}>
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        style={{
                            pointerEvents: 'auto',
                            position: 'relative',
                            overflow: 'hidden',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                            padding: '13px 16px 16px 16px',
                            background: 'var(--surface-color)',
                            color: 'var(--text-primary)',
                            borderRadius: 'var(--radius)',
                            boxShadow: 'var(--shadow-lg)',
                            borderLeft: `4px solid ${getBorderColor(toast.type)}`,
                            borderTop: '1px solid var(--border-color)',
                            borderRight: '1px solid var(--border-color)',
                            borderBottom: '1px solid var(--border-color)',
                            animation: 'slideInRightBottom 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.885rem', fontWeight: 500 }}>
                            {getIcon(toast.type)}
                            <span>{toast.message}</span>
                        </div>
                        <button
                            onClick={() => removeToast(toast.id)}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--text-muted)',
                                cursor: 'pointer',
                                padding: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                borderRadius: '4px'
                            }}
                            title="Dismiss"
                        >
                            <FaTimes size={13} />
                        </button>
                        {/* Timeout Countdown Animation Line */}
                        {toast.duration > 0 && (
                            <div
                                style={{
                                    position: 'absolute',
                                    bottom: 0,
                                    left: 0,
                                    height: '3px',
                                    backgroundColor: getBorderColor(toast.type),
                                    opacity: 0.9,
                                    width: '100%',
                                    animation: `toastCountdown ${toast.duration}ms linear forwards`
                                }}
                            />
                        )}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};
