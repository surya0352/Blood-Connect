import React from 'react';
import { Badge } from '../ui';
import { BloodType } from '../../types';

const BLOOD_TYPE_COLORS: Record<BloodType, 'primary' | 'success' | 'warning' | 'danger' | 'info'> = {
  'A+': 'danger',
  'A-': 'danger',
  'B+': 'primary',
  'B-': 'primary',
  'AB+': 'warning',
  'AB-': 'warning',
  'O+': 'success',
  'O-': 'success',
};

interface BloodTypeBadgeProps {
  bloodType: BloodType;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

export function BloodTypeBadge({ bloodType, size = 'md', showIcon = true, className = '' }: BloodTypeBadgeProps) {
  const variant = BLOOD_TYPE_COLORS[bloodType] || 'gray';

  return (
    <Badge variant={variant} size={size} className={className} dot={showIcon}>
      {bloodType}
    </Badge>
  );
}

export function BloodTypeSelector({
  value,
  onChange,
  className = '',
  disabled = false,
}: {
  value: BloodType;
  onChange: (type: BloodType) => void;
  className?: string;
  disabled?: boolean;
}) {
  const bloodTypes: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className={`flex flex-wrap gap-2 ${className}`} role="radiogroup" aria-label="Select blood type">
      {bloodTypes.map((type) => (
        <button
          key={type}
          type="button"
          onClick={() => !disabled && onChange(type)}
          disabled={disabled}
          className={`
            px-4 py-2 rounded-xl border-2 font-medium text-sm transition-all duration-200
            ${value === type
              ? 'border-primary-600 bg-primary-50 text-primary-700 shadow-sm shadow-primary-500/25'
              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          role="radio"
          aria-checked={value === type}
        >
          {type}
        </button>
      ))}
    </div>
  );
}