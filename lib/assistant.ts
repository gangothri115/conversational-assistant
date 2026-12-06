import { ChatCompletionMessageParam } from 'openai/resources/chat/completions'
import { SYSTEM_PROMPT } from '@/config/constants'
import { parse } from 'partial-json'
import { handleTool } from '@/lib/tools/tools-handling'
import useConversationStore from '@/stores/useConversationStore'

export interface MessageItem {
  type: 'message'
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface FunctionCallItem {
  type: 'function_call'
  status: 'in_progress' | 'completed' | 'failed'
  id: string
  name: string
  arguments: string
  parsedArguments: any
  output: string | null
}

export type Item = MessageItem | FunctionCallItem

export const handleTurn = async (
  messages: ChatCompletionMessageParam[],
  onMessage: (data: any) => void | Promise<void>
) => {
  console.log('Handle turn', messages)
  try {
    const response = await fetch('/api/turn_response', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ messages })
    })

    if (!response.ok) {
      console.error(`Error: ${response.statusText}`)
    }

    const reader = response.body!.getReader()
    const decoder = new TextDecoder()
    let done = false
    let buffer = ''

    while (!done) {
      const { value, done: doneReading } = await reader.read()
      done = doneReading
      const chunkValue = decoder.decode(value)
      buffer += chunkValue

      const lines = buffer.split('\n\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.slice(6)
          if (dataStr === '[DONE]') {
            done = true
            break
          }
          const data = JSON.parse(dataStr)
          await onMessage(data)
        }
      }
    }

    // Handle any remaining data in buffer
    if (buffer && buffer.startsWith('data: ')) {
      const dataStr = buffer.slice(6)
      if (dataStr !== '[DONE]') {
        const data = JSON.parse(dataStr)
        await onMessage(data)
      }
    }
  } catch (error) {
    console.error('Error handling turn:', error)
  }
}

export const processMessages = async () => {
  const {
    chatMessages,
    conversationItems,
    setChatMessages,
    setConversationItems
  } = useConversationStore.getState()

  const allConversationItems: ChatCompletionMessageParam[] = [
    {
      role: 'system',
      content: SYSTEM_PROMPT
    },
    ...conversationItems
  ]

  let assistantMessageContent = ''
  let functionArguments = ''

  await handleTurn(allConversationItems, async ({ event, data }) => {
    // Handle message from the assistant
    if (event === 'assistant_delta') {
      assistantMessageContent += data.content || ''

      // Update chat messages
      const lastItemIndex = chatMessages.length - 1
      if (
        chatMessages[lastItemIndex] &&
        chatMessages[lastItemIndex].type === 'message' &&
        chatMessages[lastItemIndex].role === 'assistant'
      ) {
        chatMessages[lastItemIndex].content = assistantMessageContent
      } else {
        chatMessages.push({
          type: 'message',
          role: 'assistant',
          content: assistantMessageContent
        })
      }
      setChatMessages([...chatMessages])

      // Update conversation items
      const lastMessageIndex = conversationItems.length - 1
      if (
        conversationItems[lastMessageIndex] &&
        conversationItems[lastMessageIndex].role === 'assistant'
      ) {
        conversationItems[lastMessageIndex].content = assistantMessageContent
      } else {
        conversationItems.push({
          role: 'assistant',
          content: assistantMessageContent
        })
      }
      setConversationItems([...conversationItems])
    }
    // Handle streaming tool call
    else if (event === 'function_arguments_delta') {
      // The API currently sends the complete arguments in one event.
      // Replace rather than append to avoid duplicating the JSON.
      functionArguments = data.arguments || ''
      let parsedFunctionArguments = {}
      if (functionArguments.length > 0) {
        parsedFunctionArguments = parse(functionArguments)
      }

      // Update chat messages
      const lastItemIndex = chatMessages.length - 1
      if (
        chatMessages[lastItemIndex] &&
        chatMessages[lastItemIndex].type === 'function_call' &&
        chatMessages[lastItemIndex].id === data.callId
      ) {
        chatMessages[lastItemIndex].arguments = functionArguments
        chatMessages[lastItemIndex].parsedArguments = parsedFunctionArguments
      } else {
        chatMessages.push({
          type: 'function_call',
          status: 'in_progress',
          id: data.callId,
          name: data.name,
          arguments: functionArguments,
          parsedArguments: parsedFunctionArguments,
          output: null
        })
      }
      setChatMessages([...chatMessages])

      // Update conversation items
      const lastMessageIndex = conversationItems.length - 1
      if (
        conversationItems[lastMessageIndex] &&
        conversationItems[lastMessageIndex].role === 'assistant'
      ) {
        if (conversationItems[lastMessageIndex].tool_calls) {
          conversationItems[lastMessageIndex].tool_calls[0].function.arguments =
            functionArguments
        } else {
          conversationItems[lastMessageIndex].tool_calls = [
            {
              id: data.callId,
              type: 'function',
              function: {
                arguments: functionArguments,
                name: data.name
              }
            }
          ]
        }
      } else {
        conversationItems.push({
          role: 'assistant',
          tool_calls: [
            {
              id: data.callId,
              type: 'function',
              function: {
                arguments: functionArguments,
                name: data.name
              }
            }
          ]
        })
      }
      setConversationItems([...conversationItems])
    }

    // Handle tool call execution
    else if (event === 'function_arguments_done') {
      // Get tool call result
      const completedArguments = data.arguments || functionArguments
      const toolCallResult = await handleTool(
        data.name,
        parse(completedArguments)
      )

      // Update chat messages
      const matchingCall = [...chatMessages].reverse().find(
        (item: any) =>
          item.type === 'function_call' && item.id === data.callId
      )

      if (matchingCall?.type === 'function_call') {
        matchingCall.status = 'completed'
        matchingCall.output = JSON.stringify(toolCallResult)
      }

      setChatMessages([...chatMessages])

      // Update conversation items
      conversationItems.push({
        role: 'tool',
        tool_call_id: data.callId,
        content: JSON.stringify(toolCallResult)
      })

      setConversationItems([...conversationItems])

      // Automatically render product cards after fetching products.
      if (data.name === 'get_products') {
        const products = toolCallResult?.products || []
        if (products.length > 0) {
          const component = {
            name: 'carousel',
            children: products.map((product: any) => ({
              name: 'item',
              id: product.id,
              item_name: product.item_name || product.name || 'Product',
              primary_image: product.primary_image || product.image || '',
              description: product.description || '',
              price: Number(product.price || 0),
            weight: product.weight ?? null,
            dimensions: product.dimensions ?? null
            }))
          }
          const uiArguments = { component }
          chatMessages.push({
            type: 'function_call',
            status: 'completed',
            id: `${data.callId}-product-ui`,
            name: 'generate_ui',
            arguments: JSON.stringify(uiArguments),
            parsedArguments: uiArguments,
            output: JSON.stringify(uiArguments)
          })
          chatMessages.push({
            type: 'message',
            role: 'assistant',
            content: 'Here are the available products. You can add any product to your cart.'
          })
        } else {
          chatMessages.push({
            type: 'message',
            role: 'assistant',
            content: 'I could not find any products right now.'
          })
        }
        setChatMessages([...chatMessages])
      }
      // Automatically render order cards after fetching orders.
      else if (data.name === 'get_orders') {
        const latestUser = [...conversationItems].reverse().find(
          (item: any) =>
            item.role === 'user' &&
            typeof item.content === 'string' &&
            !item.content.startsWith('[APP CONTEXT]')
        )
        const latestText = typeof latestUser?.content === 'string'
          ? latestUser.content.toLowerCase()
          : ''

        const orderAction =
          /complaint|claim|problem|issue/i.test(latestText) ? 'complaint' :
          /return|refund/i.test(latestText) ? 'return' :
          /cancel/i.test(latestText) ? 'cancel' : 'view'

        const savedOrderStatuses =
          typeof window !== 'undefined'
            ? JSON.parse(localStorage.getItem('demo-order-statuses') || '{}')
            : {}
        const orders = toolCallResult?.orders || []

        if (orders.length > 0) {
          const component = {
            name: 'carousel',
            children: orders.map((order: any) => ({
              name: 'order',
              id: order.id,
              total: order.total,
              status: savedOrderStatuses[order.id] || order.status,
              date: order.date,
              products: order.products,
              action: orderAction
            }))
          }

          const uiArguments = { component }

          chatMessages.push({
            type: 'function_call',
            status: 'completed',
            id: `${data.callId}-order-ui`,
            name: 'generate_ui',
            arguments: JSON.stringify(uiArguments),
            parsedArguments: uiArguments,
            output: JSON.stringify({ component })
          })

          chatMessages.push({
            type: 'message',
            role: 'assistant',
            content: 'Here are your orders. Select an order to continue.'
          })

          setChatMessages([...chatMessages])
        } else {
          chatMessages.push({
            type: 'message',
            role: 'assistant',
            content: 'You currently have no orders.'
          })
          setChatMessages([...chatMessages])
        }
      } else {
        await processMessages()
      }
    }
  })
}
