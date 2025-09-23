
'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ChefHat, Bike, Home, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const statuses = [
  { name: 'Preparing', icon: ChefHat },
  { name: 'On the way', icon: Bike },
  { name: 'Delivered', icon: Home },
];

export default function OrderStatusTracker() {
  const [currentStatus, setCurrentStatus] = useState(0);

  useEffect(() => {
    const timers = statuses.map((_, index) =>
      setTimeout(() => {
        setCurrentStatus(index + 1);
      }, (index + 1) * 7000) // 7 seconds per stage
    );

    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center relative mb-4">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-muted -translate-y-1/2" />
        <motion.div
            className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2"
            initial={{ width: '0%' }}
            animate={{ width: `${(currentStatus / statuses.length) * 100}%` }}
            transition={{ duration: 1, ease: "easeInOut" }}
        />
        {statuses.map((status, index) => (
          <div key={status.name} className="z-10 flex flex-col items-center">
            <motion.div
              className={cn(
                'flex items-center justify-center w-12 h-12 rounded-full border-2 transition-colors duration-500',
                index < currentStatus ? 'bg-primary border-primary text-primary-foreground' : 'bg-card border-border'
              )}
              animate={{ scale: index < currentStatus ? [1, 1.2, 1] : 1 }}
              transition={{ duration: 0.5 }}
            >
              {index < currentStatus -1 ? <CheckCircle className="w-6 h-6" /> : <status.icon className="w-6 h-6" />}
            </motion.div>
          </div>
        ))}
      </div>
      <div className="flex justify-between text-center">
        {statuses.map((status, index) => (
          <div key={status.name} className="w-1/3 px-1">
             <p className={cn('text-sm font-semibold transition-colors duration-500', index < currentStatus ? 'text-primary' : 'text-muted-foreground')}>
                {status.name}
             </p>
          </div>
        ))}
      </div>
      {currentStatus > statuses.length && (
         <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mt-8 p-4 bg-primary/10 rounded-lg"
         >
            <p className="font-semibold text-primary">Your order has been delivered. Enjoy your meal!</p>
        </motion.div>
      )}
    </div>
  );
}
