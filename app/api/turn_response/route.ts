import OpenAI from 'openai'
import { ChatCompletionTool } from 'openai/resources/chat/completions'
import { tools } from '@/lib/tools/tools'
import { MODEL } from '@/config/constants'

const openai = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY!,
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/'
})

export async function POST(request: Request) {
  const { messages } = await request.json()

  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages,
      temperature: 0,
      tools: tools as ChatCompletionTool[],
      parallel_tool_calls: false
    })

    const message = completion.choices[0].message

    const encoder = new TextEncoder()

    const stream = new ReadableStream({
      start(controller) {
        const send = (event: string, data: any) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ event, data })}\n\n`)
          )
        }

        if (message.content) {
          send('assistant_delta', { content: message.content })
        }

        for (const toolCall of message.tool_calls || []) {
          if (toolCall.type !== 'function') continue

          console.log('Executing tool:', toolCall.function.name)

          send('function_arguments_delta', {
            callId: toolCall.id,
            name: toolCall.function.name,
            arguments: toolCall.function.arguments
          })

          send('function_arguments_done', {
            callId: toolCall.id,
            name: toolCall.function.name,
            arguments: toolCall.function.arguments
          })
        }

        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()
      }
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive'
      }
    })
  } catch (error: any) {
    console.error('Gemini API error:', error)

    return Response.json(
      { error: error.message || 'Gemini request failed' },
      { status: 500 }
    )
  }
}
