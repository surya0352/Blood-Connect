import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { useOnClickOutside } from '../../hooks';

interface DropdownOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
}

interface DropdownProps {
  trigger: React.ReactNode;
  options: DropdownOption[];
  onSelect: (value: string) => void;
  placeholder?: string;
  value?: string;
  disabled?: boolean;
  align?: 'left' | 'right';
  maxHeight?: string;
}

export function Dropdown({
  trigger,
  options,
  onSelect,
  placeholder,
  value,
  disabled = false,
  align = 'left',
  maxHeight = '240px',
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useOnClickOutside(dropdownRef, () => setIsOpen(false));

  const handleOptionClick = (option: DropdownOption) => {
    if (!option.disabled) {
      onSelect(option.value);
      setIsOpen(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div ref={dropdownRef} className="relative inline-block" onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          inline-flex items-center justify-between w-full px-4 py-3 rounded-xl border bg-white text-gray-900
          transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'border-gray-300 hover:border-gray-400'}
        `}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={placeholder}
      >
        <span className="truncate flex-1 text-left">
          {value && selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`ml-2 w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          className={`
            absolute z-50 mt-1.5 w-full min-w-[200px] bg-white rounded-xl border border-gray-200
            shadow-lg overflow-hidden animate-in
            ${align === 'right' ? 'right-0' : 'left-0'}
          `}
          style={{ maxHeight }}
          role="listbox"
          aria-label={placeholder}
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleOptionClick(option)}
              disabled={option.disabled}
              className={`
                w-full px-4 py-3 text-left flex items-center gap-3
                transition-colors
                ${option.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}
                ${option.danger ? 'text-red-600' : 'text-gray-900'}
                ${value === option.value ? 'bg-primary-50' : ''}
              `}
              role="option"
              aria-selected={value === option.value}
              aria-disabled={option.disabled}
            >
              {option.icon && <span className="flex-shrink-0 w-5 h-5">{option.icon}</span>}
              <span className="flex-1">{option.label}</span>
              {value === option.value && (
                <Check className="w-4 h-4 text-primary-600 flex-shrink-0" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface ActionDropdownProps {
  trigger: React.ReactNode;
  items: Array<{
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
    danger?: boolean;
    disabled?: boolean;
  }>;
  align?: 'left' | 'right';
}

export function ActionDropdown({ trigger, items, align = 'right' }: ActionDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useOnClickOutside(dropdownRef, () => setIsOpen(false));

  return (
    <div ref={dropdownRef} className="relative inline-block">
      <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>

      {isOpen && (
        <div
          className={`
            absolute z-50 mt-1.5 min-w-[160px] bg-white rounded-xl border border-gray-200
            shadow-lg overflow-hidden animate-in
            ${align === 'right' ? 'right-0' : 'left-0'}
          `}
          role="menu"
        >
          {items.map((item, index) => (
            <button
              key={index}
              type="button"
              onClick={() => {
                item.onClick();
                setIsOpen(false);
              }}
              disabled={item.disabled}
              className={`
                w-full px-4 py-2.5 text-left flex items-center gap-3
                transition-colors
                ${item.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}
                ${item.danger ? 'text-red-600' : 'text-gray-900'}
              `}
              role="menuitem"
              aria-disabled={item.disabled}
            >
              {item.icon && <span className="flex-shrink-0 w-5 h-5">{item.icon}</span>}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}