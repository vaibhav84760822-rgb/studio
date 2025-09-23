
export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  reviews: number;
}

export interface CartItem extends FoodItem {
  quantity: number;
  specialInstructions?: string;
  cartItemId?: string;
}
