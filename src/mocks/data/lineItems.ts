import type { LineItem } from '@/types/expense'
import type { Receipt } from '@/types/receipt'

/**
 * Typical shelf prices in cents. They only decide how each receipt's total is
 * split across its items, so item amounts add up to the receipt total, except
 * on receipts flagged total_mismatch (see MISREAD below).
 */
// prettier-ignore
const TYPICAL_PRICE: Record<string, number> = {
  // Groceries
  'Milk 1L': 289, 'Eggs (12)': 449, 'Sourdough bread': 549, Bananas: 199,
  'Chicken breast': 1199, 'Rice 2kg': 699, Broccoli: 249, 'Olive oil': 1299,
  Apples: 449, Spinach: 349, Tomatoes: 399, Avocados: 599, 'Greek yogurt': 549,
  Cheddar: 649, 'Penne pasta': 199, 'Tomato sauce': 349, 'Salmon fillet': 1599,
  'Coffee beans': 1499, 'Paper towels': 999, Carrots: 179, Onions: 229,
  Garlic: 129, Lemons: 299, 'Laundry detergent': 1899, 'Chicken thighs': 999,
  'Ground beef': 899, Tortillas: 399, Lettuce: 249, Cereal: 549,
  'Frozen peas': 299, Blueberries: 499, Kale: 349, 'Sweet potatoes': 399,
  Ginger: 199, Butter: 549, Flour: 399, Sugar: 349, 'Orange juice': 499,
  Oats: 449, 'Peanut butter': 499, 'Dish soap': 399, 'Toilet paper': 1199,
  'Bell peppers': 399, Cucumber: 149, Potatoes: 499, Mozzarella: 549,
  Bacon: 749, 'Sparkling water': 599, Granola: 649, Honey: 799,
  Strawberries: 499, Mushrooms: 349, Toothpaste: 449, 'Trash bags': 899,
  Hummus: 449, 'Frozen pizza': 699, 'Ice cream': 599, 'Dark chocolate': 399,
  Almonds: 899, Bagels: 449,
  // Dining
  'Burrito bowl': 1395, 'Iced tea': 395, 'Chips & salsa': 495, 'Flat white': 525,
  Croissant: 375, Ramen: 1695, Gyoza: 795, Edamame: 595, 'Green tea': 395,
  Americano: 450, 'Large pepperoni': 2199, 'Garlic bread': 699,
  'Chicken wrap': 1395, Lemonade: 450, Espresso: 350, Pho: 1595,
  'Spring rolls': 895, 'Thai iced tea': 550, Margherita: 1795,
  'Caesar salad': 1195, Soda: 295, 'Tacos (3)': 1395, Horchata: 450,
  Churros: 695, Cappuccino: 525, 'Blueberry muffin': 450,
  // Transport
  'Unleaded 91': 4500, 'Car wash': 1200, 'Taxi fare': 2000,
  'Monthly pass': 3000, 'Parking (3h)': 1200,
}

/** The receipts mock only names a receipt's first few items; these fill the rest. */
// prettier-ignore
const GROCERY_FILLERS = [
  'Bananas', 'Orange juice', 'Oats', 'Peanut butter', 'Dish soap', 'Milk 1L',
  'Toilet paper', 'Bell peppers', 'Cucumber', 'Potatoes', 'Mozzarella',
  'Bacon', 'Eggs (12)', 'Sparkling water', 'Granola', 'Honey', 'Strawberries',
  'Mushrooms', 'Toothpaste', 'Trash bags', 'Hummus', 'Frozen pizza',
  'Ice cream', 'Dark chocolate', 'Almonds', 'Bagels', 'Sourdough bread',
]

/** Same receipt → same filler items on every load. */
function seed(text: string) {
  let hash = 0
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return Math.abs(hash)
}

function itemNames(receipt: Receipt) {
  const names = [...(receipt.itemPreview ?? [])]
  const start = seed(receipt.id)
  for (
    let i = 0;
    names.length < receipt.itemCount && i < GROCERY_FILLERS.length;
    i++
  ) {
    const name = GROCERY_FILLERS[(start + i * 7) % GROCERY_FILLERS.length]
    if (!names.includes(name)) names.push(name)
  }
  return names
}

/** On total_mismatch receipts the items come up this short, like a misread line. */
const MISREAD = 250

function splitReceipt(receipt: Receipt): LineItem[] {
  const names = itemNames(receipt)
  const weights = names.map((name) => TYPICAL_PRICE[name] ?? 400)
  const weightSum = weights.reduce((sum, w) => sum + w, 0)
  const itemsTotal = receipt.issues?.includes('total_mismatch')
    ? receipt.total - MISREAD
    : receipt.total
  let remaining = itemsTotal

  return names.map((name, i) => {
    const isLast = i === names.length - 1
    const amount = isLast
      ? remaining
      : Math.round((itemsTotal * weights[i]) / weightSum)
    remaining -= amount
    return {
      id: `${receipt.id}-${i + 1}`,
      receiptId: receipt.id,
      name,
      merchant: receipt.merchant,
      category: receipt.category,
      date: receipt.date,
      amount,
    }
  })
}

const cache = new WeakMap<Receipt, LineItem[]>()

/** Every line item across these receipts. Each receipt is split once and reused. */
export function toLineItems(receipts: Receipt[]): LineItem[] {
  return receipts.flatMap((receipt) => {
    let items = cache.get(receipt)
    if (!items) {
      items = splitReceipt(receipt)
      cache.set(receipt, items)
    }
    return items
  })
}
