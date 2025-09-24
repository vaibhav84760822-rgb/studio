
'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { menuData } from '@/lib/menu-data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useCart } from '@/context/cart-context';
import { useFavorites } from '@/context/favorites-context';
import { BiteSizedLogo } from '@/components/icons';
import { Search, Heart, Plus, QrCode } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { FoodItem as FoodItemType } from '@/lib/types';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ThemeToggle } from '@/components/theme-toggle';

const categories = [
  'All',
  'Appetizers',
  'Burgers',
  'Pizza',
  'Salads',
  'Sides',
  'Desserts',
  'Drinks'
];

export default function MenuPage() {
  const { addItem } = useCart();
  const { favoriteIds, toggleFavorite, isFavorite } = useFavorites();
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(false);
  const [loginStep, setLoginStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('All');

  const handleAddToCartFromCard = (item: FoodItemType) => {
    addItem({ ...item, quantity: 1 });
    toast({
      title: 'Added to cart!',
      description: `1x ${item.name}`,
    });
  }

  const handleOpenLoginDialog = () => {
    setLoginStep('phone');
    setPhoneNumber('');
    setOtp('');
    setIsLoginDialogOpen(true);
  }

  const handleSendOtp = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginStep('otp');
    toast({
      title: 'OTP Sent',
      description: 'A one-time password has been sent to your phone.',
    });
  };

  const handleVerifyOtp = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // In a real app, you'd verify the OTP here.
    setIsLoginDialogOpen(false);
    toast({
      title: 'Sign In Successful',
      description: 'Welcome back!',
    });
  };

  const filteredMenu = menuData.filter(item => {
    const matchesSearchTerm = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              item.description.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearchTerm) {
      return false;
    }
    
    if (activeTab === 'Favorites') {
      return isFavorite(item.id);
    }

    return item.category === activeTab || activeTab === 'All';
  });

  return (
    <div className="p-4">
      <header className="flex items-center justify-between mb-6">
        <BiteSizedLogo className="h-8 w-auto text-primary" />
        <h1 className="text-2xl font-bold font-headline text-foreground">
          Today's Menu
        </h1>
        <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="icon" asChild>
              <Link href="/share">
                <QrCode />
              </Link>
            </Button>
            <Button variant="outline" onClick={handleOpenLoginDialog}>Sign In</Button>
        </div>
      </header>

      <div className="relative mb-6">
        <Input
          type="text"
          placeholder="Search menu..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mb-6">
        <ScrollArea className="w-full whitespace-nowrap">
            <TabsList>
                <TabsTrigger key="Favorites" value="Favorites">
                    <Heart className="w-4 h-4 mr-2" /> Favorites
                </TabsTrigger>
                {categories.map(category => (
                    <TabsTrigger key={category} value={category}>{category}</TabsTrigger>
                ))}
            </TabsList>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </Tabs>


      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <AnimatePresence>
          {filteredMenu.map((item, index) => {
            const placeholder = PlaceHolderImages.find(p => p.id === item.image);
            const itemIsFavorite = isFavorite(item.id);
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="relative"
              >
                <Card 
                  className="overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl group h-full flex flex-col"
                >
                  <Link href={`/item/${item.id}`} className="flex-grow flex flex-col cursor-pointer">
                    <CardHeader className="p-0">
                      {placeholder && (
                        <div className="aspect-[4/3] w-full overflow-hidden">
                          <Image
                            src={placeholder.imageUrl}
                            alt={item.name}
                            width={400}
                            height={300}
                            data-ai-hint={placeholder.imageHint}
                            className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                            priority={index < 4}
                          />
                        </div>
                      )}
                    </CardHeader>
                    <CardContent className="p-4 flex-grow flex flex-col">
                      <CardTitle className="font-headline text-lg">{item.name}</CardTitle>
                      <CardDescription className="mt-1 text-sm flex-grow">
                        {item.description}
                      </CardDescription>
                    </CardContent>
                  </Link>
                  <CardFooter className="flex items-center justify-between p-4 pt-0 mt-auto">
                    <p className="text-lg font-bold text-primary">${item.price.toFixed(2)}</p>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-accent hover:bg-accent/10"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCartFromCard(item);
                      }}
                    >
                        <Plus className="w-5 h-5"/>
                    </Button>
                  </CardFooter>
                </Card>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 rounded-full bg-background/70 hover:bg-background text-rose-500 hover:text-rose-600 w-8 h-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(item.id);
                  }}
                >
                  <Heart className={`w-5 h-5 ${itemIsFavorite ? 'fill-current' : ''}`} />
                </Button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredMenu.length === 0 && (
         <div className="text-center py-12">
            <p className="text-lg font-semibold text-muted-foreground">
                {activeTab === 'Favorites' ? "You haven't favorited any items yet." : "No items match your search."}
            </p>
            {activeTab === 'Favorites' && <p className="text-sm text-muted-foreground mt-2">Click the heart icon on any item to save it here!</p>}
        </div>
      )}

      <Dialog open={isLoginDialogOpen} onOpenChange={setIsLoginDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          {loginStep === 'phone' && (
            <form onSubmit={handleSendOtp}>
              <DialogHeader>
                <DialogTitle>Sign In</DialogTitle>
                <DialogDescription>
                  Enter your phone number to receive a one-time password.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="phone" className="text-right">
                    Phone
                  </Label>
                  <Input 
                    id="phone" 
                    type="tel" 
                    placeholder="123-456-7890" 
                    className="col-span-3"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Send OTP</Button>
              </DialogFooter>
            </form>
          )}
           {loginStep === 'otp' && (
            <form onSubmit={handleVerifyOtp}>
                <DialogHeader>
                    <DialogTitle>Verify OTP</DialogTitle>
                    <DialogDescription>
                    Enter the 6-digit code sent to {phoneNumber}.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="otp" className="text-right">
                          OTP
                      </Label>
                      <Input 
                        id="otp" 
                        type="text" 
                        placeholder="123456" 
                        className="col-span-3" 
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        required
                      />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Verify & Sign In</Button>
                </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

    </div>
  );
}
