
export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  reviews: number;
  sales: number;
  nutrition: {
    calories: number;
    protein: string;
    carbs: string;
    fat: string;
  };
}

export interface CartItem extends FoodItem {
  quantity: number;
  specialInstructions?: string;
  cartItemId?: string;
}
