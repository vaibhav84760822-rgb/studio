import type {FoodItem} from './types';
import menuDataJson from './menu-data.json';

const rawMenuData: Omit<FoodItem, 'category'>[] = menuDataJson.menuData;

export const menuData: FoodItem[] = rawMenuData.map(item => {
    const name = item.name.toLowerCase();
    let category = 'Sides';
    if (name.includes('burger')) category = 'Burgers';
    else if (name.includes('pizza') || name.includes('flatbread')) category = 'Pizza';
    else if (name.includes('salad')) category = 'Salads';
    else if (name.includes('soda') || name.includes('juice') || name.includes('coffee') || name.includes('tea') || name.includes('lassi') || name.includes('lemonade') || name.includes('milkshake')) category = 'Drinks';
    else if (name.includes('cake') || name.includes('pie') || name.includes('sundae') || name.includes('cheesecake') || name.includes('tiramisu') || name.includes('brownie')) category = 'Desserts';
    else if (['spring rolls', 'momos', 'garlic bread', 'spinach artichoke dip', 'calamari', 'bruschetta'].some(t => name.includes(t))) category = 'Appetizers';
    return { ...item, category, sales: item.sales || 0 };
});
