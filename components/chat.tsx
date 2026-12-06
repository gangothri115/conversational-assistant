'use client'

import { Item } from '@/lib/assistant'
import React, { useEffect, useRef, useState } from 'react'
import ToolCall from './tool-call'
import Message from './message'
import ThemeToggle from './theme-toggle'
import CartDrawer from './cart-drawer'

interface ChatProps {
  items: Item[]
  onSendMessage: (message: string) => void
}

const Chat: React.FC<ChatProps> = ({ items, onSendMessage }) => {
  const itemsEndRef = useRef<HTMLDivElement>(null)
  const [inputMessageText, setinputMessageText] = useState<string>('')

  const scrollToBottom = () => {
    itemsEndRef.current?.scrollIntoView({ behavior: 'instant' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [items])

  return (
    <div className="flex justify-center items-center size-full bg-[#10131b] text-[#dce1eb]">
      <div className="flex h-full min-h-0 grow flex-col max-w-[750px] gap-2">
        <div className="flex justify-end items-center gap-2 px-5 pt-3">
          <CartDrawer />
          <ThemeToggle />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 md:px-10">
          <div className="space-y-1 pt-4 ">
            {items.map((item, index) => (
              <React.Fragment key={index}>
                {item.type === 'function_call' ? (
                  <ToolCall
                    functionCall={item}
                    previousItem={items[index - 1]}
                  />
                ) : (
                  <Message message={item} />
                )}
              </React.Fragment>
            ))}
            <div ref={itemsEndRef} />
          </div>
        </div>
        {items.length === 1 && items[0].type === 'message' && items[0].role === 'assistant' && (
          <div className="px-4 md:px-10 pb-3">
            <p className="text-sm font-semibold text-gray-300 mb-2">
              What would you like to do?
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                ['📦 View Orders', 'Show my orders'],
                ['❌ Cancel Order', 'I want to cancel an order'],
                ['↩️ Return Product', 'I want to return a product'],
                ['⚠️ File a Complaint', 'I want to file a complaint'],
                ['🛍️ Browse Products', 'Show available products'],
                ['🛒 Add to Cart', 'Help me add a product to my cart']
              ].map(([label, prompt]) => (
                <button
                  key={label}
                  onClick={() => onSendMessage(prompt)}
                  className="rounded-full border border-[#394153] bg-[#202532] px-3 py-2 text-sm text-gray-200 hover:bg-[#30394b] hover:border-violet-400 transition"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="shrink-0 p-4 px-4 md:px-10">
          <div className="flex items-center">
            <div className="flex w-full items-center">
              <div className="flex w-full flex-col gap-1.5 rounded-[26px] border border-[#394153] p-1.5 transition-colors bg-[#202532] shadow-lg">
                <div className="flex items-center gap-1.5 md:gap-2 pl-4">
                  <div className="flex min-w-0 flex-1 flex-col">
                    <textarea
                      id="prompt-textarea"
                      tabIndex={0}
                      dir="auto"
                      rows={1}
                      placeholder="Send message"
                      className="m-0 w-full resize-none border-0 focus:outline-none focus:ring-0 text-sm text-gray-100 placeholder:text-gray-500 bg-transparent px-0 py-2 max-h-[20dvh]"
                      value={inputMessageText}
                      onChange={e => setinputMessageText(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          onSendMessage(inputMessageText)
                          setinputMessageText('')
                        }
                      }}
                    />
                  </div>
                  <button
                    disabled={!inputMessageText}
                    data-testid="send-button"
                    className="flex size-8 items-center justify-center rounded-full bg-violet-600 text-white transition-colors hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:bg-[#394153] disabled:text-gray-500 disabled:hover:opacity-100"
                    onClick={() => {
                      onSendMessage(inputMessageText)
                      setinputMessageText('')
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="32"
                      height="32"
                      fill="none"
                      viewBox="0 0 32 32"
                      className="icon-2xl"
                    >
                      <path
                        fill="currentColor"
                        fillRule="evenodd"
                        d="M15.192 8.906a1.143 1.143 0 0 1 1.616 0l5.143 5.143a1.143 1.143 0 0 1-1.616 1.616l-3.192-3.192v9.813a1.143 1.143 0 0 1-2.286 0v-9.813l-3.192 3.192a1.143 1.143 0 1 1-1.616-1.616z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Chat
