
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, ShoppingCart, Receipt, BarChart, LifeBuoy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/cart-context';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';

const navItems = [
  { href: '/', icon: Home, label: 'Menu' },
  { href: '/cart', icon: ShoppingCart, label: 'Cart' },
  { href: '/order/latest', icon: Receipt, label: 'Orders' },
  { href: '/analytics', icon: BarChart, label: 'Analytics' },
  { href: '/customer-care', icon: LifeBuoy, label: 'Care' },
];

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { itemCount, latestOrderId } = useCart();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleOrdersClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (!latestOrderId) {
      toast({
        title: 'No Orders Yet',
        description: 'You can see your order status here after placing an order.',
      });
      router.push('/cart');
    } else {
      router.push(`/order/${latestOrderId}`);
    }
  };
  
  const getHref = (href: string) => {
    if (href === '/order/latest') {
      if (!isClient) {
        // Return a safe default for server-side rendering
        return '#';
      }
      return latestOrderId ? `/order/${latestOrderId}` : '#';
    }
    return href;
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 border-t bg-card text-card-foreground shadow-t mx-auto max-w-md">
      <div className="flex h-full items-center justify-around">
        {navItems.map(({ href, icon: Icon, label }) => {
          const finalHref = getHref(href);
          const isOrderLink = href === '/order/latest';
          const isActive = 
            (href === '/' && pathname === '/') ||
            (href !== '/' && href !== '/order/latest' && pathname.startsWith(href)) ||
            (isOrderLink && pathname.startsWith('/order/'));

          return (
            <Link
              key={label}
              href={finalHref}
              onClick={isOrderLink ? handleOrdersClick : undefined}
              className={cn(
                'flex flex-col items-center justify-center gap-1 p-2 transition-colors duration-200',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <div className="relative">
                <Icon className="h-6 w-6" />
                {label === 'Cart' && itemCount > 0 && (
                  <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {itemCount}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
