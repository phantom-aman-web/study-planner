import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg';
  status?: 'online' | 'busy' | 'offline';
}

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

// Generate a consistent hue from name string
const getHue = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return Math.abs(hash) % 360;
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  size = 'md',
  status = 'online',
}) => {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  const statusClasses = {
    online: 'bg-emerald-500 ring-2 ring-white',
    busy: 'bg-amber-500 ring-2 ring-white',
    offline: 'bg-gray-400 ring-2 ring-white',
  };

  const showImage = src && !imgError;
  const hue = getHue(alt || 'U');
  const initials = getInitials(alt || 'User');

  return (
    <div className="relative inline-block">
      {showImage ? (
        <img
          src={src}
          alt={alt}
          onError={() => setImgError(true)}
          className={`${sizeClasses[size]} rounded-full object-cover shadow-sm border border-white`}
        />
      ) : (
        <div
          className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-bold shadow-sm border border-white select-none`}
          style={{
            background: `hsl(${hue}, 60%, 80%)`,
            color: `hsl(${hue}, 60%, 25%)`,
          }}
        >
          {initials}
        </div>
      )}
      {status && (
        <span
          className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ${statusClasses[status]}`}
        />
      )}
    </div>
  );
};
