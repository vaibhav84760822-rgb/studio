
'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useCart } from '@/context/cart-context';
import { useToast } from '@/hooks/use-toast';
import { menuData } from '@/lib/menu-data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Plus, Minus, Flame, Star, ChevronLeft, Heart } from 'lucide-react';
import { useFavorites } from '@/context/favorites-context';

export default function ItemDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { toggleFavorite, isFavorite } = useFavorites();

  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState('');

  const item = menuData.find((item) => item.id === params.id);
  
  if (!item) {
    return <div>Item not found</div>;
  }

  const placeholder = PlaceHolderImages.find((p) => p.id === item.image);
  const itemIsFavorite = isFavorite(item.id);

  const handleAddToCart = () => {
    addItem({ ...item, quantity, specialInstructions });
    toast({
      title: 'Added to cart!',
      description: `${quantity}x ${item.name}`,
    });
    router.push('/');
  };

  return (
    <div className="relative">
      <div className="absolute top-0 left-0 w-full h-16 bg-gradient-to-b from-black/50 to-transparent z-10" />
      <Button variant="ghost" size="icon" className="absolute top-2 left-2 z-20 h-10 w-10 bg-background/70 hover:bg-background rounded-full" onClick={() => router.back()}>
        <ChevronLeft />
      </Button>
       <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 z-20 rounded-full bg-background/70 hover:bg-background text-rose-500 hover:text-rose-600 w-10 h-10"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(item.id);
          }}
        >
          <Heart className={`w-5 h-5 ${itemIsFavorite ? 'fill-current' : ''}`} />
        </Button>

      {placeholder && (
        <div className="aspect-square w-full overflow-hidden">
          <Image
            src={placeholder.imageUrl}
            alt={item.name}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      <div className="p-6 bg-card">
        <h1 className="font-headline text-3xl font-bold">{item.name}</h1>
        <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-5 h-5 ${i < Math.round(item.rating) ? 'text-primary fill-primary' : 'text-muted-foreground/50'}`} />
            ))}
            </div>
            <span className="text-sm text-muted-foreground font-medium">({item.reviews} reviews)</span>
        </div>
        <p className="text-muted-foreground mt-4">{item.description}</p>
        
        {item.nutrition && (
          <div className="mt-6">
            <h3 className="text-md font-semibold font-headline mb-3 flex items-center gap-2"><Flame className="w-5 h-5 text-primary"/>Nutritional Info</h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm bg-muted/50 p-4 rounded-lg">
                <div className="font-medium text-foreground">Calories</div>
                <div className="text-right text-muted-foreground">{item.nutrition.calories}kcal</div>
                
                <div className="font-medium text-foreground">Protein</div>
                <div className="text-right text-muted-foreground">{item.nutrition.protein}</div>

                <div className="font-medium text-foreground">Carbs</div>
                <div className="text-right text-muted-foreground">{item.nutrition.carbs}</div>
                
                <div className="font-medium text-foreground">Fat</div>
                <div className="text-right text-muted-foreground">{item.nutrition.fat}</div>
            </div>
          </div>
        )}

        <div className="mt-6">
            <h3 className="mb-2 font-medium text-foreground">Special Instructions</h3>
            <Textarea
            placeholder="e.g. no onions, extra pickles"
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
            />
        </div>
      </div>
      
      <div className="sticky bottom-0 bg-card p-4 border-t shadow-lg-top">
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
            <Button onClick={handleAddToCart} size="lg" className="flex-grow bg-accent text-accent-foreground hover:bg-accent/90">
                Add to Cart - ${(item.price * quantity).toFixed(2)}
            </Button>
         </div>
      </div>

    </div>
  );
}
