import React from 'react';
import { cn } from '../../lib/utils';

const Card = ({ children, className, hover = true, ...props }: { children: React.ReactNode; className?: string; hover?: boolean } & React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'bg-surface-container-lowest rounded-lg p-6 shadow-sm',
      hover && 'hover:shadow-xl transition-shadow duration-300',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

export { Card };
