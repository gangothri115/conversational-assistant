'use client'

import { useEffect, useState } from 'react'

type CartItem = {
  id: string
  name: string
  price: number
  image: string
  quantity: number
}

const readCart = (): CartItem[] => {
  try {
    const value = JSON.parse(localStorage.getItem('demo-cart') || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export default function CartDrawer() {
  const [items, setItems] = useState<CartItem[]>([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const refresh = () => setItems(readCart())
    refresh()
    window.addEventListener('demo-cart-updated', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('demo-cart-updated', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  const save = (next: CartItem[]) => {
    setItems(next)
    localStorage.setItem('demo-cart', JSON.stringify(next))
    window.dispatchEvent(new Event('demo-cart-updated'))
  }

  const changeQuantity = (id: string, amount: number) => {
    const next = items
      .map(item => item.id === id
        ? { ...item, quantity: item.quantity + amount }
        : item
      )
      .filter(item => item.quantity > 0)
    save(next)
  }

  const removeItem = (id: string) => save(items.filter(item => item.id !== id))

  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * item.quantity,
    0
  )

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative rounded-full border border-border bg-card px-4 py-2 text-sm text-card-foreground shadow-sm hover:opacity-80"
        aria-label={`Open shopping cart, ${count} items`}
      >
        🛒 Cart
        <span className="ml-2 rounded-full bg-violet-600 px-2 py-0.5 text-xs text-white">
          {count}
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50">
          <button
            aria-label="Close cart"
            className="absolute inset-0 h-full w-full bg-black/60"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-border bg-background text-foreground shadow-2xl">
            <div className="flex items-center justify-between border-b border-border p-5">
              <div>
                <h2 className="text-xl font-bold">Shopping Cart</h2>
                <p className="text-sm text-muted-foreground">{count} item(s)</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg border border-border px-3 py-2 hover:bg-muted"
                aria-label="Close shopping cart"
              >
                ✕
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <span className="text-5xl">🛒</span>
                <h3 className="text-lg font-semibold">Your cart is empty</h3>
                <p className="text-sm text-muted-foreground">
                  Browse products and add something you like.
                </p>
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-violet-600 px-5 py-2 text-white hover:bg-violet-500"
                >
                  Continue shopping
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-4 overflow-y-auto p-5">
                  {items.map(item => (
                    <div key={item.id} className="flex gap-3 rounded-xl border border-border bg-card p-3">
                      <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                        {item.image && (
                          <img
                            src={item.image.startsWith('http') || item.image.startsWith('/')
                              ? item.image
                              : `/imgs/${item.image}`}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-2 text-sm font-semibold">{item.name}</h3>
                        <p className="mt-1 text-sm font-bold">
                          ${Number(item.price || 0).toFixed(2)}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            onClick={() => changeQuantity(item.id, -1)}
                            className="h-7 w-7 rounded-md border border-border hover:bg-muted"
                            aria-label={`Decrease ${item.name} quantity`}
                          >−</button>
                          <span className="min-w-5 text-center text-sm">{item.quantity}</span>
                          <button
                            onClick={() => changeQuantity(item.id, 1)}
                            className="h-7 w-7 rounded-md border border-border hover:bg-muted"
                            aria-label={`Increase ${item.name} quantity`}
                          >+</button>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="ml-auto text-xs text-red-500 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 border-t border-border p-5">
                  <div className="flex justify-between text-base font-bold">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Shipping and taxes are not included.
                  </p>
                  <button
                    onClick={() => save([])}
                    className="w-full rounded-lg border border-border py-2 text-sm hover:bg-muted"
                  >
                    Clear cart
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </>
  )
}
