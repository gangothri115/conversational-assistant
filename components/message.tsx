import { MessageItem } from '@/lib/assistant'
import React from 'react'
import ReactMarkdown from 'react-markdown'
import './message.css'

interface MessageProps {
  message: MessageItem
}

const Message: React.FC<MessageProps> = ({ message }) => {
  return (
    <div className="text-sm">
      {message.role === 'user' ? (
        <div className="flex justify-end">
          <div>
            <div className="my-2 flex justify-end text-xs text-gray-400 font-medium">
              Me
            </div>
            <div className="ml-4 rounded-[18px] border border-[#394153] px-4 py-2 md:ml-24 bg-card text-card-foreground font-light">
              <div>
                <div>
                  <ReactMarkdown>{message.content as string}</ReactMarkdown>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col">
          <div className="my-2 text-xs text-gray-400 font-medium">
            Assistant
          </div>
          <div className="flex">
            <div className="mr-4 rounded-[18px] border border-[#394153] px-4 py-2 md:mr-24 text-card-foreground bg-card font-light">
              <div>
                <ReactMarkdown>{message.content as string}</ReactMarkdown>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Message
