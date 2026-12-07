import type { CartLine } from '../store/cart'

export type CourierId = 'swiggy-porter' | 'market-courier'

export type OrderRequest = {
  courier: CourierId
  customer: { name: string; phone: string; address: string }
  slotId: string
  lines: CartLine[]
  addons: Record<string, number>
  total: number
}
export type OrderResult = { id: string; placedAt: string }

/**
 * MOCK courier integration. Replace the body with a real call to your backend.
 *
 * Swiggy Porter: when `order.courier === 'swiggy-porter'`, this is where the pickup request would be
 * created through Swiggy's business API (pickup = the market, drop = customer address). The checkout
 * already offers the option and passes it here; it does not redirect anywhere and nothing is connected yet.
 * The rest of the app only depends on this function's signature.
 */
export async function placeOrder(order: OrderRequest): Promise<OrderResult> {
  await new Promise((r) => setTimeout(r, 1100))
  void order
  const id = 'BM-' + Math.floor(10000 + Math.random() * 89999)
  return { id, placedAt: new Date().toISOString() }
}
