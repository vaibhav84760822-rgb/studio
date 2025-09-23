
'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/cart-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Minus, Plus, Trash2, ShoppingCart, LocateFixed, Tag, X, CreditCard, Wallet, Landmark } from 'lucide-react';
import AiRecommendations from '@/components/ai-recommendations';
import { AnimatePresence, motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const deliverySchema = z.object({
  fullName: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  address: z.string().min(10, { message: 'Please enter a valid address.' }),
  paymentMethod: z.enum(['card', 'upi', 'wallet', 'cod'], {
    required_error: 'You need to select a payment method.',
  }),
});

const PROMO_CODES = {
  'SAVE10': { type: 'percentage', value: 0.1 },
  '5OFF': { type: 'fixed', value: 5 },
};

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalPrice, itemCount, clearCart, setLatestOrderId } = useCart();
  const router = useRouter();
  const { toast } = useToast();

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discount: number } | null>(null);
  const [promoError, setPromoError] = useState('');

  const form = useForm<z.infer<typeof deliverySchema>>({
    resolver: zodResolver(deliverySchema),
    defaultValues: {
      fullName: '',
      address: '',
    },
  });

  const subtotal = totalPrice;
  const taxesAndFees = subtotal * 0.1;
  const finalTotal = subtotal + taxesAndFees - (appliedPromo?.discount || 0);

  const handlePlaceOrder = (values: z.infer<typeof deliverySchema>) => {
    if (finalTotal < 0) {
      toast({
        title: 'Error',
        description: 'Cannot place an order with a negative total.',
        variant: 'destructive'
      });
      return;
    }
    if (finalTotal === 0 && !appliedPromo) {
        toast({
            title: 'Error',
            description: 'Cannot place an order with zero total without a promo code.',
            variant: 'destructive'
        });
        return;
    }
    const orderId = Date.now().toString();
    // In a real app, you would save the delivery and payment info with the order
    console.log('Order placed for:', values);
    setLatestOrderId(orderId);
    clearCart();
    router.push(`/order/${orderId}`);
  };

  const handleApplyPromo = () => {
    const code = promoCode.toUpperCase() as keyof typeof PROMO_CODES;
    const promo = PROMO_CODES[code];
    if (promo) {
      let discount = 0;
      if (promo.type === 'percentage') {
        discount = totalPrice * promo.value;
      } else {
        discount = promo.value;
      }
      setAppliedPromo({ code, discount });
      setPromoError('');
      setPromoCode('');
      toast({
        title: 'Promo Applied!',
        description: `You saved $${discount.toFixed(2)}`,
      })
    } else {
      setPromoError('Invalid promo code.');
      setAppliedPromo(null);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoError('');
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
                      key={item.cartItemId}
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
                            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.cartItemId!, item.quantity - 1)}>
                                <Minus className="h-4 w-4" />
                            </Button>
                            <span className="font-bold text-center w-5">{item.quantity}</span>
                            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.cartItemId!, item.quantity + 1)}>
                                <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">${(item.price * item.quantity).toFixed(2)}</p>
                          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-7 w-7 mt-1" onClick={() => removeItem(item.cartItemId!)}>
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
          
          <div className="mt-8">
            <h2 className="text-lg font-semibold font-headline mb-2">Promo Code</h2>
            {appliedPromo ? (
              <div className="flex items-center justify-between p-3 rounded-md bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-2">
                  <Tag className="h-5 w-5 text-green-600 dark:text-green-400" />
                   <p className="text-sm font-medium text-green-800 dark:text-green-300">
                      Code <span className="font-bold">{appliedPromo.code}</span> applied!
                   </p>
                </div>
                <Button onClick={handleRemovePromo} variant="ghost" size="icon" className="h-7 w-7 text-green-600 hover:bg-green-200 dark:text-green-400 dark:hover:bg-green-800">
                    <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  placeholder="Enter code"
                  value={promoCode}
                  onChange={(e) => {
                    setPromoCode(e.target.value);
                    setPromoError('');
                  }}
                  className="flex-grow"
                />
                <Button onClick={handleApplyPromo} className="bg-primary/20 text-primary-foreground hover:bg-primary/30">Apply</Button>
              </div>
            )}
            {promoError && <p className="text-sm text-destructive mt-2">{promoError}</p>}
          </div>

          <div className="mt-6 space-y-2">
             <div className="flex justify-between text-lg font-medium">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
            </div>
             <div className="flex justify-between text-muted-foreground">
                <span>Taxes & Fees</span>
                <span>${taxesAndFees.toFixed(2)}</span>
            </div>
            {appliedPromo && (
              <div className="flex justify-between text-green-600 dark:text-green-400 font-medium">
                <span>Discount ({appliedPromo.code})</span>
                <span>-${appliedPromo.discount.toFixed(2)}</span>
              </div>
            )}
            <Separator className="my-2"/>
             <div className="flex justify-between text-xl font-bold">
                <span>Total</span>
                <span>${finalTotal > 0 ? finalTotal.toFixed(2) : '0.00'}</span>
            </div>
          </div>

          <div className="mt-6">
            <AiRecommendations />
          </div>

          <Card className="mt-8">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold font-headline mb-4">Checkout</h2>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handlePlaceOrder)} className="space-y-6">
                  <div className="space-y-4">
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
                  </div>

                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>Payment Method</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex flex-col space-y-1"
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0 p-3 rounded-md border has-[:checked]:border-primary">
                              <FormControl>
                                <RadioGroupItem value="card" />
                              </FormControl>
                              <FormLabel className="font-normal flex items-center gap-3">
                                <CreditCard className="w-5 h-5"/> Credit/Debit Card
                              </FormLabel>
                            </FormItem>
                             <FormItem className="flex items-center space-x-3 space-y-0 p-3 rounded-md border has-[:checked]:border-primary">
                              <FormControl>
                                <RadioGroupItem value="upi" />
                              </FormControl>
                              <FormLabel className="font-normal flex items-center gap-3">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><path fill="currentColor" d="M14.22 3.829c-1.334 0-2.34.45-3.01.99l.78 1.4c.489-.38 1.25-.71 2.29-.71c1.47 0 2.29.83 2.29 1.95v.23c0 .5-.16 1.05-.48 1.62c-.31.54-.78 1.16-1.39 1.84c-.58.65-1.12 1.3-1.63 1.96c-.49.65-1.03 1.4-1.03 2.54v.38h2.38v-.38c0-.66.19-1.2.53-1.74c.33-.52.79-1.12 1.38-1.82c.58-.68 1.13-1.35 1.6-1.96c.6-.76 1.1-1.74 1.1-2.82c0-2.1-1.55-3.69-4.2-3.69m-5.46 2.92v2.17H5.97v1.4h2.79v4.25H5.97v1.4h6.05v-1.4h-2.79v-4.25h2.79v-1.4H8.76z"/></svg>
                                UPI
                              </FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0 p-3 rounded-md border has-[:checked]:border-primary">
                              <FormControl>
                                <RadioGroupItem value="wallet" />
                              </FormControl>
                              <FormLabel className="font-normal flex items-center gap-3">
                                <Wallet className="w-5 h-5"/> Wallet
                              </FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0 p-3 rounded-md border has-[:checked]:border-primary">
                              <FormControl>
                                <RadioGroupItem value="cod" />
                              </FormControl>
                              <FormLabel className="font-normal flex items-center gap-3">
                                <Landmark className="w-5 h-5"/> Cash on Delivery
                              </FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90 text-lg py-6 mt-4" disabled={finalTotal < 0}>
                    {finalTotal <= 0 && appliedPromo !== null ? 'Enjoy your free meal!' : 'Place Order' }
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

    