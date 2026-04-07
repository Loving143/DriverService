import React from 'react';
import { getStatusColor } from '../../services/api';

const Badge = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  className = '' 
}) => {
  const baseClasses = 'inline-flex items-center font-medium rounded-full';
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-xs',
    lg: 'px-3 py-1 text-sm',
  };

  const variantClasses = {
    primary: 'bg-primary-100 text-primary-800',
    success: 'bg-success-100 text-success-800',
    warning: 'bg-warning-100 text-warning-800',
    danger: 'bg-danger-100 text-danger-800',
    gray: 'bg-gray-100 text-gray-800',
  };

  // If variant is an email status, use the status color function
  const statusColor = getStatusColor(variant);
  const finalVariant = statusColor ? statusColor.replace('badge-', '') : variant;

  return (
    <span 
      className={`
        ${baseClasses} 
        ${sizeClasses[size]} 
        ${variantClasses[finalVariant] || variantClasses.primary}
        ${className}
      `}
    >
      {children}
    </span>
  );
};

export default Badge;