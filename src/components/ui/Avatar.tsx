import { ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { getInitials } from '../../lib/utils';

interface AvatarProps {
  src?: string | null;
  firstName: string;
  lastName: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export default function Avatar({
  src,
  firstName,
  lastName,
  size = 'md',
  className,
}: AvatarProps) {
  const initials = getInitials(firstName, lastName);

  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  };

  const colors = [
    'bg-primary-500',
    'bg-success-500',
    'bg-warning-500',
    'bg-secondary-500',
    'bg-primary-600',
    'bg-success-600',
  ];

  const colorIndex = (firstName.charCodeAt(0) + lastName.charCodeAt(0)) % colors.length;

  if (src) {
    return (
      <img
        src={src}
        alt={`${firstName} ${lastName}`}
        className={cn('rounded-full object-cover', sizes[size], className)}
      />
    );
  }

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center text-white font-medium',
        sizes[size],
        colors[colorIndex],
        className
      )}
    >
      {initials}
    </div>
  );
}

export function AvatarGroup({
  avatars,
  max = 4,
  size = 'sm',
}: {
  avatars: Array<{ firstName: string; lastName: string; src?: string | null }>;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
}) {
  const displayAvatars = avatars.slice(0, max);
  const remaining = avatars.length - max;

  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  return (
    <div className="flex -space-x-2">
      {displayAvatars.map((avatar, index) => (
        <Avatar
          key={index}
          {...avatar}
          size={size}
          className="ring-2 ring-white dark:ring-secondary-800"
        />
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            'rounded-full flex items-center justify-center bg-secondary-200 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300 font-medium ring-2 ring-white dark:ring-secondary-800',
            sizes[size]
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}
