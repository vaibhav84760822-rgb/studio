

'use client';

import { useState } from 'react';
import Image from 'next/image';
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { menuData } from '@/lib/menu-data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useCart } from '@/context/cart-context';
import { useFavorites } from '@/context/favorites-context';
import { BiteSizedLogo } from '@/components/icons';
import { Plus, Minus, ShoppingCart, Search, Star, Heart, Flame } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { FoodItem as FoodItemType } from '@/lib/types';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

const categories = [
  'All',
  ...new Set(menuData.map(item => item.category)),
  'Favorites'
];

export default function MenuPage() {
  const [selectedItem, setSelectedItem] = useState<FoodItemType | null>(null);
  const { addItem } = useCart();
  const { favoriteIds, toggleFavorite, isFavorite } = useFavorites();
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(false);
  const [loginStep, setLoginStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('All');

  const handleOpenSheet = (item: FoodItemType) => {
    setSelectedItem(item);
    setQuantity(1);
    setSpecialInstructions('');
  };

  const handleCloseSheet = () => {
    setSelectedItem(null);
  };

  const handleAddToCartFromSheet = () => {
    if (selectedItem) {
      addItem({ ...selectedItem, quantity, specialInstructions });
      toast({
        title: 'Added to cart!',
        description: `${quantity}x ${selectedItem.name}`,
      });
      handleCloseSheet();
    }
  };
  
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

    if (activeTab === 'All') {
      return true;
    }
    
    if (activeTab === 'Favorites') {
      return isFavorite(item.id);
    }

    return item.category === activeTab;
  });

  return (
    <div className="p-4">
      <header className="flex items-center justify-between mb-6">
        <BiteSizedLogo className="h-8 w-auto text-primary" />
        <h1 className="text-2xl font-bold font-headline text-foreground">
          Today's Menu
        </h1>
        <Button variant="outline" onClick={handleOpenLoginDialog}>Sign In</Button>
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
                  className="overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:scale-[1.02] cursor-pointer h-full flex flex-col"
                >
                  <div onClick={() => handleOpenSheet(item)} className="flex-grow flex flex-col">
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
                    <CardContent className="p-4 flex-grow">
                      <CardTitle className="font-headline text-lg">{item.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < Math.round(item.rating) ? 'text-primary fill-primary' : 'text-muted-foreground/50'}`} />
                          ))}
                        </div>
                         <span className="text-xs text-muted-foreground font-medium">({item.reviews} reviews)</span>
                      </div>
                      <CardDescription className="mt-1 text-sm h-10 overflow-hidden">
                        {item.description}
                      </CardDescription>
                    </CardContent>
                  </div>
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
                        <ShoppingCart className="w-5 h-5"/>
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

      <Sheet open={!!selectedItem} onOpenChange={handleCloseSheet}>
        <SheetContent className="flex flex-col">
          {selectedItem && (
            <>
              <SheetHeader>
                {(() => {
                  const placeholder = PlaceHolderImages.find(p => p.id === selectedItem.image);
                  if (placeholder) {
                    return (
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-lg">
                        <Image
                          src={placeholder.imageUrl}
                          alt={selectedItem.name}
                          width={400}
                          height={300}
                          data-ai-hint={placeholder.imageHint}
                          className="object-cover w-full h-full"
                        />
                      </div>
                    );
                  }
                  return null;
                })()}
                <SheetTitle className="font-headline text-2xl mt-4">{selectedItem.name}</SheetTitle>
                <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-5 h-5 ${i < Math.round(selectedItem.rating) ? 'text-primary fill-primary' : 'text-muted-foreground/50'}`} />
                    ))}
                    </div>
                    <span className="text-sm text-muted-foreground font-medium">({selectedItem.reviews} reviews)</span>
                </div>
                <SheetDescription>{selectedItem.description}</SheetDescription>
              </SheetHeader>
              <div className="flex-grow py-4 space-y-6">
                <div>
                    <h3 className="mb-2 font-medium text-foreground">Special Instructions</h3>
                    <Textarea
                    placeholder="e.g. no onions, extra pickles"
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    />
                </div>
                {selectedItem.nutrition && (
                  <div>
                    <h3 className="text-md font-semibold font-headline mb-3 flex items-center gap-2"><Flame className="w-5 h-5 text-primary"/>Nutritional Info</h3>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm bg-muted/50 p-4 rounded-lg">
                      <div className="font-medium text-foreground">Calories</div>
                      <div className="text-right text-muted-foreground">{selectedItem.nutrition.calories}kcal</div>
                      
                      <div className="font-medium text-foreground">Protein</div>
                      <div className="text-right text-muted-foreground">{selectedItem.nutrition.protein}</div>

                      <div className="font-medium text-foreground">Carbs</div>
                      <div className="text-right text-muted-foreground">{selectedItem.nutrition.carbs}</div>
                      
                      <div className="font-medium text-foreground">Fat</div>
                      <div className="text-right text-muted-foreground">{selectedItem.nutrition.fat}</div>
                    </div>
                  </div>
                )}
              </div>
              <SheetFooter className="mt-auto">
                 <div className="flex items-center justify-between w-full gap-4">
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" onClick={() => setQuantity(q => Math.max(1, q-1))}>
                            <Minus className="h-4 w-4" />
                        </Button>
                        <span className="text-lg font-bold w-10 text-center">{quantity}</span>
                        <Button variant="outline" size="icon" onClick={() => setQuantity(q => q+1)}>
                            <Plus className="h-4 w-4" />
                        </Button>
                    </div>
                    <Button onClick={handleAddToCartFromSheet} className="flex-grow bg-accent text-accent-foreground hover:bg-accent/90">
                        Add to Cart - ${(selectedItem.price * quantity).toFixed(2)}
                    </Button>
                 </div>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>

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
