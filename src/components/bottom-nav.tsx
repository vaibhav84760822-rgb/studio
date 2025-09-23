
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ShoppingCart, Receipt } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/cart-context';

const navItems = [
  { href: '/', icon: Home, label: 'Menu' },
  { href: '/cart', icon: ShoppingCart, label: 'Cart' },
  { href: '/order/latest', icon: Receipt, label: 'Orders' },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { itemCount, latestOrderId } = useCart();

  const getHref = (href: string) => {
    if (href === '/order/latest') {
      return latestOrderId ? `/order/${latestOrderId}` : '/cart';
    }
    return href;
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 border-t bg-card text-card-foreground shadow-t mx-auto max-w-md">
      <div className="flex h-full items-center justify-around">
        {navItems.map(({ href, icon: Icon, label }) => {
          const finalHref = getHref(href);
          const isActive = (href === '/' && pathname === '/') || (href !== '/' && pathname.startsWith(href));

          return (
            <Link
              key={label}
              href={finalHref}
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
