'use client'

import { useState, useEffect, useRef } from 'react'
import { Send, Minimize2, Maximize2, Moon, Sun, X, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

interface Message {
  id: string
  type: 'user' | 'bot'
  content: string
  timestamp: Date
  followUps?: string[]
  metadata?: {
    processing_time?: string
    knowledge_base_hits?: number
    conversation_context_used?: boolean
  }
}

interface ChatResponse {
  response: string
  confidence: number
  sources_used: string[]
  suggested_follow_ups: string[]
  metadata: {
    processing_time: string
    knowledge_base_hits: number
    conversation_context_used: boolean
  }
}

function TypeShimmer() {
  return (
    <div className="flex gap-1 py-2">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 animate-bounce"
          style={{ animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 py-12">
      <div className="mb-4 text-5xl text-gray-300 dark:text-gray-500">💬</div>
      <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
        How can I help?
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Ask anything about patelkhush.com...
      </p>
    </div>
  )
}

function MessageBubble({
  message,
  onFollowUpClick,
}: {
  message: Message
  onFollowUpClick: (question: string) => void
}) {
  const isUser = message.type === 'user'

  return (
    <div
      key={message.id}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 animate-fade-in`}
    >
      <div
        className={`max-w-xs lg:max-w-sm px-4 py-3 rounded-2xl break-words ${
          isUser
            ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-br-none'
            : 'bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 text-gray-900 dark:text-white rounded-bl-none'
        }`}
      >
        <p className="text-sm leading-relaxed">{message.content}</p>
        {message.metadata && message.type === 'bot' && (
          <div className="text-xs mt-2 opacity-70">
            {message.metadata.knowledge_base_hits > 0 && (
              <div>{message.metadata.knowledge_base_hits} source(s) used</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function ChatWindow({
  isOpen,
  isDarkMode,
  onToggleDarkMode,
  onClose,
}: {
  isOpen: boolean
  isDarkMode: boolean
  onToggleDarkMode: () => void
  onClose: () => void
}) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    setError(null)
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          agent_id: '68fde29571c6b27d6c8ebb73',
          session_id: typeof window !== 'undefined' ? `session_${Date.now()}` : undefined,
        }),
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`)
      }

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Failed to get response')
      }

      const chatResponse: ChatResponse = data.response
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: chatResponse.response,
        timestamp: new Date(),
        followUps: chatResponse.suggested_follow_ups || [],
        metadata: chatResponse.metadata,
      }

      setMessages((prev) => [...prev, botMessage])
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to send message. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleFollowUpClick = (followUp: string) => {
    setInput(followUp)
  }

  return (
    <div
      className={`fixed bottom-0 right-0 w-full lg:w-96 h-screen lg:h-[600px] lg:rounded-t-2xl lg:bottom-4 lg:right-4 flex flex-col shadow-2xl transition-all duration-300 ${
        isDarkMode
          ? 'bg-gray-900 text-white'
          : 'bg-white text-gray-900'
      } border ${
        isDarkMode ? 'border-gray-700' : 'border-gray-200'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between p-4 border-b ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <h2 className="font-semibold text-sm">patelkhush.com Chat</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleDarkMode}
            className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
            aria-label="Toggle dark mode"
          >
            {isDarkMode ? (
              <Sun size={16} />
            ) : (
              <Moon size={16} />
            )}
          </button>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
            aria-label="Close chat"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div
        className={`flex-1 overflow-y-auto p-4 ${
          messages.length === 0 ? 'flex items-center justify-center' : ''
        }`}
      >
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {messages.map((message) => (
              <div key={message.id}>
                <MessageBubble
                  message={message}
                  onFollowUpClick={handleFollowUpClick}
                />

                {/* Follow-up Questions */}
                {message.type === 'bot' &&
                  message.followUps &&
                  message.followUps.length > 0 && (
                    <div className="mb-4 space-y-2">
                      {message.followUps.map((followUp, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleFollowUpClick(followUp)}
                          className={`w-full text-left text-xs p-2 rounded-lg transition-colors ${
                            isDarkMode
                              ? 'bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white'
                              : 'bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-900'
                          }`}
                        >
                          {followUp}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-2">
                <div
                  className={`p-3 rounded-2xl rounded-bl-none ${
                    isDarkMode
                      ? 'bg-gray-700'
                      : 'bg-gray-100'
                  }`}
                >
                  <TypeShimmer />
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                <p className="text-xs text-red-700 dark:text-red-400">{error}</p>
              </div>
            )}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <form
        onSubmit={handleSendMessage}
        className={`border-t ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        } p-4 space-y-3`}
      >
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about patelkhush.com..."
            disabled={loading}
            className={`text-sm ${
              isDarkMode
                ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500'
                : 'bg-gray-50 border-gray-300 text-gray-900'
            }`}
            aria-label="Chat message input"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-3 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            aria-label="Send message"
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  )
}

export default function HomePage() {
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)

  useEffect(() => {
    const savedDarkMode = localStorage.getItem('chatbot-dark-mode')
    if (savedDarkMode) {
      setIsDarkMode(JSON.parse(savedDarkMode))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('chatbot-dark-mode', JSON.stringify(isDarkMode))
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Welcome to patelkhush.com
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Use the chat bubble in the bottom-right to ask questions about this website.
          </p>
        </div>
      </div>

      {/* Chat Window */}
      {isChatOpen && (
        <ChatWindow
          isOpen={isChatOpen}
          isDarkMode={isDarkMode}
          onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          onClose={() => setIsChatOpen(false)}
        />
      )}

      {/* Floating Chat Bubble */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-4 right-4 w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all flex items-center justify-center z-50 hover:scale-110"
          aria-label="Open chat"
        >
          <MessageCircle size={24} />
        </button>
      )}
    </div>
  )
}
