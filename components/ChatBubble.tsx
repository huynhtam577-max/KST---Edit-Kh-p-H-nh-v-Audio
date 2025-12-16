import React from 'react';
import { Sender, Message } from '../types';
import { Bot, User, FileText, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ChatBubbleProps {
  message: Message;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isBot = message.sender === Sender.Bot;

  return (
    <div className={`flex w-full mb-6 ${isBot ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${isBot ? 'bg-indigo-600 mr-3' : 'bg-slate-600 ml-3'}`}>
          {isBot ? <Bot size={20} className="text-white" /> : <User size={20} className="text-white" />}
        </div>

        {/* Bubble Content */}
        <div className={`flex flex-col ${isBot ? 'items-start' : 'items-end'}`}>
          <div 
            className={`px-5 py-3.5 rounded-2xl shadow-md text-sm leading-relaxed whitespace-pre-wrap
              ${isBot 
                ? 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700' 
                : 'bg-indigo-600 text-white rounded-tr-none'
              }
            `}
          >
            {message.isTyping ? (
              <div className="flex items-center space-x-2">
                <Loader2 className="animate-spin h-4 w-4" />
                <span>Thinking...</span>
              </div>
            ) : message.isFileUpload ? (
               <div className="flex items-center space-x-3">
                 <div className="p-2 bg-white/20 rounded-lg">
                   <FileText size={24} />
                 </div>
                 <div className="flex flex-col">
                    <span className="font-semibold">File Uploaded</span>
                    <span className="text-xs opacity-80">{message.fileName}</span>
                 </div>
               </div>
            ) : (
              <div className="markdown-body">
                 {/* Use ReactMarkdown to render the Gemini response nicely */}
                 <ReactMarkdown 
                    components={{
                      h1: ({node, ...props}) => <h1 className="text-xl font-bold mb-2 mt-4" {...props} />,
                      h2: ({node, ...props}) => <h2 className="text-lg font-bold mb-2 mt-3" {...props} />,
                      p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                      strong: ({node, ...props}) => <strong className="font-bold text-indigo-300" {...props} />,
                    }}
                 >
                   {message.text}
                 </ReactMarkdown>
              </div>
            )}
          </div>
          <span className="text-xs text-slate-500 mt-1 px-1">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};