
'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/cart-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Minus, Plus, Trash2, ShoppingCart, LocateFixed } from 'lucide-react';
import AiRecommendations from '@/components/ai-recommendations';
import { AnimatePresence, motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const deliverySchema = z.object({
  fullName: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  address: z.string().min(10, { message: 'Please enter a valid address.' }),
});

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalPrice, itemCount, clearCart, setLatestOrderId } = useCart();
  const router = useRouter();

  const form = useForm<z.infer<typeof deliverySchema>>({
    resolver: zodResolver(deliverySchema),
    defaultValues: {
      fullName: '',
      address: '',
    },
  });

  const handlePlaceOrder = (values: z.infer<typeof deliverySchema>) => {
    const orderId = Date.now().toString();
    // In a real app, you would save the delivery info with the order
    console.log('Order placed for:', values);
    setLatestOrderId(orderId);
    clearCart();
    router.push(`/order/${orderId}`);
  };

  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="text-2xl font-bold font-headline text-foreground">
          Your Cart
        </h1>
      </header>

      {itemCount === 0 ? (
        <div className="flex flex-col items-center justify-center text-center h-96">
          <ShoppingCart className="w-16 h-16 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold text-foreground">Your cart is empty</h2>
          <p className="text-muted-foreground mt-2">Looks like you haven't added anything to your cart yet.</p>
          <Button onClick={() => router.push('/')} className="mt-6 bg-accent text-accent-foreground hover:bg-accent/90">
            Start Ordering
          </Button>
        </div>
      ) : (
        <>
          <Card>
            <CardContent className="p-0">
              <AnimatePresence>
                {items.map((item, index) => {
                  const placeholder = PlaceHolderImages.find(p => p.id === item.image);
                  return (
                    <motion.div
                      key={item.id + item.specialInstructions}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex items-center gap-4 p-4">
                        {placeholder && (
                          <Image
                            src={placeholder.imageUrl}
                            alt={item.name}
                            width={80}
                            height={80}
                            className="rounded-lg object-cover aspect-square"
                          />
                        )}
                        <div className="flex-grow">
                          <h3 className="font-semibold">{item.name}</h3>
                          {item.specialInstructions && <p className="text-xs text-muted-foreground italic mt-1">"{item.specialInstructions}"</p>}
                          <div className="flex items-center gap-2 mt-2">
                            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                                <Minus className="h-4 w-4" />
                            </Button>
                            <span className="font-bold text-center w-5">{item.quantity}</span>
                            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                                <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">${(item.price * item.quantity).toFixed(2)}</p>
                          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-7 w-7 mt-1" onClick={() => removeItem(item.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      {index < items.length - 1 && <Separator />}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </CardContent>
          </Card>
          
          <div className="mt-6 space-y-2">
             <div className="flex justify-between text-lg font-medium">
                <span>Subtotal</span>
                <span>${totalPrice.toFixed(2)}</span>
            </div>
             <div className="flex justify-between text-muted-foreground">
                <span>Taxes & Fees</span>
                <span>${(totalPrice * 0.1).toFixed(2)}</span>
            </div>
            <Separator className="my-2"/>
             <div className="flex justify-between text-xl font-bold">
                <span>Total</span>
                <span>${(totalPrice * 1.1).toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-6">
            <AiRecommendations />
          </div>

          <Card className="mt-8">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold font-headline mb-4">Delivery Details</h2>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handlePlaceOrder)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Address</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Textarea placeholder="123 Main St, Anytown, USA" {...field} className="pr-10" />
                             <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 text-muted-foreground h-7 w-7">
                                <LocateFixed className="h-4 w-4" />
                             </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90 text-lg py-6 mt-4">
                    Place Order
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
