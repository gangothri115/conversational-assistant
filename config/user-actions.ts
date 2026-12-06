// User actions that are used in custom components defined in the config/ui/components.tsx
// Use this to define user-triggered actions that impact the conversation history

import { processMessages } from '@/lib/assistant'
import useConversationStore from '@/stores/useConversationStore'
import { ChatCompletionMessageParam } from 'openai/resources/chat/completions'
import { handleTool } from '@/lib/tools/tools-handling'

// Adds the user action as context to the conversation history and calls processMessages to get a response from the assistant
const addUserActionToContext = async (message: string) => {
  const { addConversationItem } = useConversationStore.getState()

  const conversationItem: ChatCompletionMessageParam = {
    role: 'user',
    content: `[APP CONTEXT] ${message}`
  }

  addConversationItem(conversationItem)
  await processMessages()
}

export const addToCart = async (
  productId: string,
  productName: string,
  price?: number,
  image?: string
) => {
  if (typeof window === 'undefined') return

  const parameters = {
    items: [{ productId, quantity: 1 }]
  }

  await handleTool('add_to_cart', parameters)

  let cart: any[] = []
  try {
    cart = JSON.parse(localStorage.getItem('demo-cart') || '[]')
    if (!Array.isArray(cart)) cart = []
  } catch {
    cart = []
  }

  const existing = cart.find((item: any) => item.id === productId)

  if (existing) {
    existing.quantity += 1
    if (typeof price === 'number') existing.price = price
    if (image) existing.image = image
    if (productName) existing.name = productName
  } else {
    cart.push({
      id: productId,
      name: productName || 'Product',
      price: typeof price === 'number' ? price : 0,
      image: image || '',
      quantity: 1
    })
  }

  localStorage.setItem('demo-cart', JSON.stringify(cart))
  window.dispatchEvent(new Event('demo-cart-updated'))

  const store = useConversationStore.getState()
  store.addChatMessage({
    type: 'message',
    role: 'assistant',
    content: `${productName || 'Product'} added to cart.`
  })
}

export const selectOrder = async (
  order: any,
  action: 'return' | 'complaint' | 'cancel' | 'view' = 'view'
) => {
  const { addChatMessage } = useConversationStore.getState()

  // Viewing an order should display its details, not open an action form.
  if (action === 'view') {
    const productNames = (order.products || [])
      .map((product: any) => {
        const name = product.item?.item_name || 'Product'
        return `${name} x ${product.quantity ?? 1}`
      })
      .join(', ')

    addChatMessage({
      type: 'message',
      role: 'assistant',
      content:
        `Order #${order.id}\n` +
        `Status: ${order.status || 'Unknown'}\n` +
        `Total: $${order.total ?? 0}\n` +
        `Products: ${productNames || 'No product details available.'}`
    })
    return
  }

  const componentName =
    action === 'return'
      ? 'return_product_form'
      : action === 'complaint'
        ? 'complaint_product_form'
        : 'cancellation_form'

  const component = {
    name: componentName,
    order
  }

  addChatMessage({
    type: 'function_call',
    status: 'completed',
    id: `order-action-${Date.now()}`,
    name: 'generate_ui',
    arguments: JSON.stringify({ component }),
    parsedArguments: { component },
    output: null
  })
}

export const submitProductRequest = async (
  orderId: string,
  productId: string,
  productName: string,
  action: 'return' | 'complaint',
  details: string,
  quantity: number = 1
) => {
  const store = useConversationStore.getState()
  const description =
    `Product: ${productName}. Product ID: ${productId}. ` +
    `Quantity: ${quantity}. Customer details: ${details}`

  // First file the claim for the selected product
  const claimResult = await handleTool('file_claim', {
    orderId,
    reason: action === 'return' ? 'Product return request' : 'Product complaint',
    description
  })

  if (action === 'return') {
    // Create the return only after the claim call succeeds
    const returnResult = await handleTool('create_return', {
      orderId,
      return_items: [{ productId, quantity }]
    })

    const message =
      `Return request submitted for ${productName} ` +
      `(Order #${orderId}). ${claimResult.message} ${returnResult.message}`

    store.addConversationItem({ role: 'assistant', content: message })
    store.addChatMessage({
      type: 'message',
      role: 'assistant',
      content: message
    })
  } else {
    const message =
      `Complaint submitted for ${productName} ` +
      `(Order #${orderId}). ${claimResult.message}`

    store.addConversationItem({ role: 'assistant', content: message })
    store.addChatMessage({
      type: 'message',
      role: 'assistant',
      content: message
    })
  }
}

export const cancelOrder = async (orderId: string, reason: string) => {
  if (typeof window === 'undefined') return

  const storageKey = 'demo-order-statuses'
  const savedStatuses = JSON.parse(localStorage.getItem(storageKey) || '{}')

  if (savedStatuses[orderId] === 'cancelled') {
    const message = `Order ${orderId} is already cancelled.`
    useConversationStore.getState().addChatMessage({
      type: 'message',
      role: 'assistant',
      content: message
    })
    return
  }

  savedStatuses[orderId] = 'cancelled'
  localStorage.setItem(storageKey, JSON.stringify(savedStatuses))

  const store = useConversationStore.getState()
  const userMessage = `Cancellation requested for order ${orderId}. Reason: ${reason}`
  const successMessage =
    `Order ${orderId} has been marked as cancelled in this demo. Your updated order status is Cancelled.`

  store.addChatMessage({
    type: 'message',
    role: 'assistant',
    content: successMessage
  })
}
