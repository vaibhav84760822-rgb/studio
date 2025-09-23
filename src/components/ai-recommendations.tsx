
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useCart } from '@/context/cart-context';
import { getFoodRecommendation } from '@/ai/flows/ai-powered-food-recommendation';
import type { FoodRecommendationOutput, FoodItem } from '@/ai/flows/ai-powered-food-recommendation';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Wand2, PlusCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { menuData } from '@/lib/menu-data';

export default function AiRecommendations() {
  const { items, addItem: addToCart } = useCart();
  const [recommendations, setRecommendations] = useState<FoodRecommendationOutput | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  useEffect(() => {
    if (items.length > 0) {
      startTransition(async () => {
        const currentOrder = items.map(item => ({
          name: item.name,
          description: item.description,
          price: item.price,
        }));
        const result = await getFoodRecommendation({ currentOrder });
        setRecommendations(result);
      });
    }
  }, [items]);
  
  const handleAddItem = (recommendedItem: FoodItem) => {
    const fullMenuItem = menuData.find(item => item.name === recommendedItem.name);
    if(fullMenuItem) {
        addToCart({...fullMenuItem, quantity: 1});
        toast({
            title: 'Added to cart!',
            description: `${fullMenuItem.name}`,
        });
    }
  };

  if (isPending) {
    return (
      <div className="text-center p-6 bg-card rounded-lg">
        <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-4"/>
        <p className="font-semibold text-foreground">Finding recommendations for you...</p>
        <p className="text-sm text-muted-foreground">Our AI is cooking up some suggestions!</p>
      </div>
    );
  }

  if (!recommendations || recommendations.recommendedItems.length === 0) {
    return null;
  }

  return (
    <div className="mt-8">
      <h2 className="text-xl font-bold font-headline flex items-center gap-2 mb-4">
        <Wand2 className="text-primary" />
        You might also like...
      </h2>
      <div className="space-y-4">
        {recommendations.recommendedItems.map((item, index) => (
          <Card key={index} className="bg-primary/10 border-primary/20">
            <CardHeader>
                <CardTitle className="text-lg">{item.name}</CardTitle>
            </CardHeader>
            <CardContent>
                <CardDescription>{item.description}</CardDescription>
            </CardContent>
            <CardFooter className="flex justify-between items-center">
              <p className="font-bold text-primary text-lg">${item.price.toFixed(2)}</p>
              <Button size="sm" variant="ghost" className="text-accent hover:bg-accent/10" onClick={() => handleAddItem(item)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add
              </Button>
            </CardFooter>
          </Card>
        ))}
         <p className="text-xs text-center text-muted-foreground italic pt-2">{recommendations.reason}</p>
      </div>
    </div>
  );
}
