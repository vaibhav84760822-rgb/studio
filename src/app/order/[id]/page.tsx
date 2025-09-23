
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CheckCircle2, PartyPopper } from 'lucide-react';
import { Button } from '@/components/ui/button';
import OrderStatusTracker from '@/components/order-status-tracker';
import { motion, AnimatePresence } from 'framer-motion';

export default function OrderStatusPage() {
  const params = useParams();
  const router = useRouter();
  const [showConfirmation, setShowConfirmation] = useState(true);
  const [orderTime, setOrderTime] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowConfirmation(false);
    }, 4000); // Show confirmation for 4 seconds
    
    setOrderTime(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }));

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="p-4 flex flex-col items-center justify-center h-full">
      <AnimatePresence mode="wait">
        {showConfirmation ? (
          <motion.div
            key="confirmation"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <PartyPopper className="w-20 h-20 text-primary mx-auto mb-6" />
            <h1 className="text-3xl font-bold font-headline text-foreground mb-2">Order Confirmed!</h1>
            <p className="text-muted-foreground mb-4">Thank you for your purchase.</p>
            <div className="text-sm text-foreground space-y-1">
              <p>
                Order ID: <span className="font-semibold text-primary">#{params.id}</span>
              </p>
              <p>
                Order Time: <span className="font-semibold">{orderTime}</span>
              </p>
            </div>
            <p className="text-sm text-muted-foreground mt-4">We're preparing your food now.</p>
          </motion.div>
        ) : (
          <motion.div
            key="tracker"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full"
          >
            <h1 className="text-2xl font-bold font-headline text-center text-foreground mb-8">Track Your Order</h1>
            <OrderStatusTracker />
            <div className="mt-12 text-center">
              <Button onClick={() => router.push('/')} className="bg-accent text-accent-foreground hover:bg-accent/90">
                Order Again
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
