import React, { forwardRef } from 'react';

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  shape?: 'circle' | 'square';
  status?: 'online' | 'offline' | 'busy' | 'away';
  statusPosition?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}

const sizeClasses = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
  '2xl': 'w-24 h-24 text-2xl',
};

const statusSizeClasses = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-3.5 h-3.5',
  '2xl': 'w-4 h-4',
};

const statusPositionClasses = {
  'bottom-right': 'bottom-0 right-0',
  'bottom-left': 'bottom-0 left-0',
  'top-right': 'top-0 right-0',
  'top-left': 'top-0 left-0',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getColorFromName(name: string): string {
  const colors = [
    'bg-primary-500',
    'bg-green-500',
    'bg-blue-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-orange-500',
    'bg-teal-500',
    'bg-indigo-500',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      src,
      alt,
      name,
      size = 'md',
      shape = 'circle',
      status,
      statusPosition = 'bottom-right',
      className = '',
      ...props
    },
    ref
  ) => {
    const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-xl';
    const hasImage = src && src.length > 0;
    const initials = name ? getInitials(name) : '?';
    const bgColor = name ? getColorFromName(name) : 'bg-gray-400';

    return (
      <div
        ref={ref}
        className={`
          relative inline-flex items-center justify-center overflow-hidden
          ${sizeClasses[size]} ${shapeClass} ${className}
        `}
        {...props}
      >
        {hasImage ? (
          <img
            src={src}
            alt={alt || name || 'Avatar'}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className={`w-full h-full ${bgColor} flex items-center justify-center text-white font-medium`}>
            {initials}
          </div>
        )}
        {status && (
          <span
            className={`
              absolute rounded-full border-2 border-white
              ${statusSizeClasses[size]} ${statusPositionClasses[statusPosition]}
            `}
            style={{
              backgroundColor:
                status === 'online'
                  ? '#22c55e'
                  : status === 'busy'
                  ? '#ef4444'
                  : status === 'away'
                  ? '#f59e0b'
                  : '#9ca3af',
            }}
            aria-label={status}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

export const AvatarGroup = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { max?: number }>(
  ({ children, max = 5, className = '', ...props }, ref) => {
    const kids = React.Children.toArray(children);
    const visibleChildren = kids.slice(0, max);
    const remainingCount = kids.length - max;

    return (
      <div ref={ref} className={`flex -space-x-2 ${className}`} {...props}>
        {visibleChildren.map((child, index) => {
            const childElement = child as React.ReactElement<{ className?: string }>;
            const childProps = childElement.props;
            return React.cloneElement(childElement, {
              key: index,
              className: `ring-2 ring-white ${childProps.className || ''}`,
            });
          })}
        {remainingCount > 0 && (
          <div className={`
            flex items-center justify-center border-2 border-white text-xs font-medium text-gray-600 bg-gray-100
            ${sizeClasses.md} rounded-full
          `}>
            +{remainingCount}
          </div>
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = 'AvatarGroup';