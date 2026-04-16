import React, { useEffect } from 'react';
import { ErrorType } from '../utils/errorHandler';

interface ErrorAlertProps {
  error: any;
  onClose?: () => void;
  autoClose?: boolean;
  duration?: number;
}

const ErrorAlert: React.FC<ErrorAlertProps> = ({
  error,
  onClose,
  autoClose = true,
  duration = 5000
}) => {
  // 自动关闭
  useEffect(() => {
    if (autoClose && onClose) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [autoClose, onClose, duration]);

  // 根据错误类型获取样式和图标
  const getErrorStyles = () => {
    switch (error?.type) {
      case ErrorType.NETWORK:
        return {
          bgColor: 'bg-red-100',
          borderColor: 'border-red-400',
          textColor: 'text-red-700',
          icon: '🔄'
        };
      case ErrorType.AUTHENTICATION:
        return {
          bgColor: 'bg-yellow-100',
          borderColor: 'border-yellow-400',
          textColor: 'text-yellow-700',
          icon: '🔐'
        };
      case ErrorType.VALIDATION:
        return {
          bgColor: 'bg-blue-100',
          borderColor: 'border-blue-400',
          textColor: 'text-blue-700',
          icon: '⚠️'
        };
      case ErrorType.SERVER:
        return {
          bgColor: 'bg-purple-100',
          borderColor: 'border-purple-400',
          textColor: 'text-purple-700',
          icon: '🖥️'
        };
      default:
        return {
          bgColor: 'bg-gray-100',
          borderColor: 'border-gray-400',
          textColor: 'text-gray-700',
          icon: '❌'
        };
    }
  };

  const styles = getErrorStyles();

  if (!error) return null;

  return (
    <div className={`${styles.bgColor} ${styles.borderColor} ${styles.textColor} border px-4 py-3 rounded relative`}>
      <div className="flex items-center">
        <div className="mr-3 text-lg">{styles.icon}</div>
        <div>
          <strong className="font-medium">{error.message || '发生错误'}</strong>
          {error.details && (
            <p className="mt-1 text-sm">{JSON.stringify(error.details)}</p>
          )}
        </div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 focus:outline-none"
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default ErrorAlert;