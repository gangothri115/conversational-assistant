// User actions that are used in custom components defined in the config/ui/components.tsx
// Use this to define user-triggered actions that impact the conversation history

import { processMessages } from '@/lib/assistant'
import useConversationStore from '@/stores/useConversationStore'
import { ChatCompletionMessageParam } from 'openai/resources/chat/completions'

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

export const addToCart = async (productId: string) => {
  const userMessage = `User added product ${productId} to cart.`
  await addUserActionToContext(userMessage)
}


export const selectOrder = async (order: any) => {
  const { addChatMessage, setChatMessages } = useConversationStore.getState()

  const component = {
    name: 'cancellation_form',
    order
  }

  addChatMessage({
    type: 'function_call',
    status: 'completed',
    id: `cancel-${Date.now()}`,
    name: 'generate_ui',
    arguments: JSON.stringify({ component }),
    parsedArguments: { component },
    output: null
  })
}

export const cancelOrder = async (orderId: string, reason: string) => {
  const store = useConversationStore.getState()

  const userMessage = `Cancellation requested for order ${orderId}. Reason: ${reason}`
  const successMessage =
    `Your cancellation request for order ${orderId} has been submitted successfully. This is a demo confirmation.`

  store.addConversationItem({
    role: 'user',
    content: `[APP CONTEXT] ${userMessage}`
  })

  store.addConversationItem({
    role: 'assistant',
    content: successMessage
  })

  store.addChatMessage({
    type: 'message',
    role: 'assistant',
    content: successMessage
  })
}
