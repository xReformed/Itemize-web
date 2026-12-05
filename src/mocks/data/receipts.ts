import { format, subDays } from 'date-fns'
import type { Receipt } from '@/types/receipt'

/** Dates relative to today so date filters and "recent" lists stay realistic. */
const daysAgo = (n: number) => format(subDays(new Date(), n), 'yyyy-MM-dd')

/** All scanned receipts, newest first. */
export const receipts: Receipt[] = [
  { id: 'r1', merchant: 'FreshMart', category: 'groceries', itemCount: 14, date: daysAgo(0), total: 8640, status: 'processed', itemPreview: ['Milk 1L', 'Eggs (12)', 'Sourdough bread', 'Bananas'] },
  { id: 'r2', merchant: 'Metro Fuel', category: 'transport', itemCount: 1, date: daysAgo(0), total: 4500, status: 'processed', itemPreview: ['Unleaded 91'] },
  { id: 'r3', merchant: 'Urban Eats', category: 'dining', itemCount: 3, date: daysAgo(1), total: 3275, status: 'needs_review', issues: ['total_mismatch'], itemPreview: ['Burrito bowl', 'Iced tea', 'Chips & salsa'] },
  { id: 'r4', merchant: 'City Market', category: 'groceries', itemCount: 9, date: daysAgo(2), total: 5410, status: 'processed', itemPreview: ['Chicken breast', 'Rice 2kg', 'Broccoli', 'Olive oil'] },
  { id: 'r5', merchant: 'Bean & Brew', category: 'dining', itemCount: 2, date: daysAgo(3), total: 850, status: 'needs_review', issues: ['date_unreadable', 'items_unreadable'], itemPreview: ['Flat white', 'Croissant'] },
  { id: 'r6', merchant: 'Green Grocer', category: 'groceries', itemCount: 6, date: daysAgo(4), total: 2315, status: 'processed', itemPreview: ['Apples', 'Spinach', 'Tomatoes', 'Avocados'] },
  { id: 'r7', merchant: 'City Cab', category: 'transport', itemCount: 1, date: daysAgo(5), total: 1880, status: 'processed', itemPreview: ['Taxi fare'] },
  { id: 'r8', merchant: 'Noodle House', category: 'dining', itemCount: 4, date: daysAgo(6), total: 4620, status: 'processed', itemPreview: ['Ramen', 'Gyoza', 'Edamame', 'Green tea'] },
  { id: 'r9', merchant: 'FreshMart', category: 'groceries', itemCount: 11, date: daysAgo(8), total: 7395, status: 'processed', itemPreview: ['Greek yogurt', 'Cheddar', 'Penne pasta', 'Tomato sauce'] },
  { id: 'r10', merchant: 'Bean & Brew', category: 'dining', itemCount: 1, date: daysAgo(9), total: 450, status: 'processed', itemPreview: ['Americano'] },
  { id: 'r11', merchant: 'Metro Fuel', category: 'transport', itemCount: 2, date: daysAgo(11), total: 5230, status: 'processed', itemPreview: ['Unleaded 91', 'Car wash'] },
  { id: 'r12', merchant: 'Pizza Corner', category: 'dining', itemCount: 2, date: daysAgo(12), total: 2899, status: 'processed', itemPreview: ['Large pepperoni', 'Garlic bread'] },
  { id: 'r13', merchant: 'City Market', category: 'groceries', itemCount: 15, date: daysAgo(14), total: 9860, status: 'processed', itemPreview: ['Salmon fillet', 'Milk 1L', 'Coffee beans', 'Paper towels'] },
  { id: 'r14', merchant: 'Metro Transit', category: 'transport', itemCount: 1, date: daysAgo(15), total: 3000, status: 'processed', itemPreview: ['Monthly pass'] },
  { id: 'r15', merchant: 'Urban Eats', category: 'dining', itemCount: 2, date: daysAgo(17), total: 2150, status: 'processed', itemPreview: ['Chicken wrap', 'Lemonade'] },
  { id: 'r16', merchant: 'Green Grocer', category: 'groceries', itemCount: 5, date: daysAgo(19), total: 1940, status: 'processed', itemPreview: ['Carrots', 'Onions', 'Garlic', 'Lemons'] },
  { id: 'r17', merchant: 'FreshMart', category: 'groceries', itemCount: 18, date: daysAgo(21), total: 21999, status: 'processed', itemPreview: ['Laundry detergent', 'Olive oil', 'Chicken thighs', 'Coffee beans'] },
  { id: 'r18', merchant: 'ParkRight', category: 'transport', itemCount: 1, date: daysAgo(22), total: 1200, status: 'processed', itemPreview: ['Parking (3h)'] },
  { id: 'r19', merchant: 'Bean & Brew', category: 'dining', itemCount: 1, date: daysAgo(24), total: 350, status: 'processed', itemPreview: ['Espresso'] },
  { id: 'r20', merchant: 'Noodle House', category: 'dining', itemCount: 3, date: daysAgo(26), total: 3810, status: 'processed', itemPreview: ['Pho', 'Spring rolls', 'Thai iced tea'] },
  { id: 'r21', merchant: 'Metro Fuel', category: 'transport', itemCount: 1, date: daysAgo(29), total: 4860, status: 'processed', itemPreview: ['Unleaded 91'] },
  { id: 'r22', merchant: 'City Market', category: 'groceries', itemCount: 8, date: daysAgo(31), total: 4725, status: 'processed', itemPreview: ['Ground beef', 'Tortillas', 'Cheddar', 'Lettuce'] },
  { id: 'r23', merchant: 'Pizza Corner', category: 'dining', itemCount: 3, date: daysAgo(34), total: 3450, status: 'processed', itemPreview: ['Margherita', 'Caesar salad', 'Soda'] },
  { id: 'r24', merchant: 'FreshMart', category: 'groceries', itemCount: 12, date: daysAgo(37), total: 6830, status: 'processed', itemPreview: ['Milk 1L', 'Cereal', 'Bananas', 'Frozen peas'] },
  { id: 'r25', merchant: 'City Cab', category: 'transport', itemCount: 1, date: daysAgo(40), total: 2240, status: 'processed', itemPreview: ['Taxi fare'] },
  { id: 'r26', merchant: 'Urban Eats', category: 'dining', itemCount: 4, date: daysAgo(44), total: 4180, status: 'processed', itemPreview: ['Burrito bowl', 'Tacos (3)', 'Horchata', 'Churros'] },
  { id: 'r27', merchant: 'Green Grocer', category: 'groceries', itemCount: 7, date: daysAgo(48), total: 2670, status: 'processed', itemPreview: ['Blueberries', 'Kale', 'Sweet potatoes', 'Ginger'] },
  { id: 'r28', merchant: 'Metro Transit', category: 'transport', itemCount: 1, date: daysAgo(52), total: 3000, status: 'processed', itemPreview: ['Monthly pass'] },
  { id: 'r29', merchant: 'Bean & Brew', category: 'dining', itemCount: 2, date: daysAgo(57), total: 975, status: 'processed', itemPreview: ['Cappuccino', 'Blueberry muffin'] },
  { id: 'r30', merchant: 'FreshMart', category: 'groceries', itemCount: 10, date: daysAgo(63), total: 5980, status: 'processed', itemPreview: ['Eggs (12)', 'Butter', 'Flour', 'Sugar'] },
  { id: 'r31', merchant: 'Noodle House', category: 'dining', itemCount: 2, date: daysAgo(70), total: 2760, status: 'processed', itemPreview: ['Ramen', 'Gyoza'] },
  { id: 'r32', merchant: 'Metro Fuel', category: 'transport', itemCount: 1, date: daysAgo(78), total: 4710, status: 'processed', itemPreview: ['Unleaded 91'] },
]
