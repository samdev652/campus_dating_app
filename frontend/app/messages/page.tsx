'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { MessageCircle, ArrowLeft, Send } from 'lucide-react'
import { apiClient } from '@/lib/api'

interface Conversation {
  id: string
  matched_user_id: string
  matched_user_alias: string
  matched_user_avatar: Record<string, any>
  last_message: string | null
  last_message_time: string | null
  unread_count: number
}

interface Message {
  id: string
  content: string
  sender: string
  sender_alias: string
  sender_avatar: Record<string, any>
  is_own_message: boolean
  status: string
  created_at: string
  delivered_at: string | null
  read_at: string | null
}

export default function MessagesPage() {
  const router = useRouter()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedMatch, setSelectedMatch] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Load conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Check authentication
        const hasToken = localStorage.getItem('access_token')
        if (!hasToken) {
          router.replace('/auth/login')
          return
        }

        apiClient.reloadTokens()
        const convsData = await apiClient.getConversations()
        setConversations(convsData)
      } catch (err: any) {
        console.error('Failed to fetch conversations:', err)
        if (err.response?.status === 401) {
          router.replace('/auth/login')
        } else {
          setError('Failed to load conversations')
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchConversations()
  }, [router])

  // Load messages when conversation is selected
  useEffect(() => {
    if (!selectedMatch) return

    const fetchMessages = async () => {
      try {
        setIsLoading(true)
        const messagesData = await apiClient.getMessages(selectedMatch)
        setMessages(messagesData.results || [])

        // Mark as read
        await apiClient.markMessagesAsRead(selectedMatch)
      } catch (err: any) {
        console.error('Failed to fetch messages:', err)
        setError('Failed to load messages')
      } finally {
        setIsLoading(false)
      }
    }

    fetchMessages()
  }, [selectedMatch])

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedMatch || !newMessage.trim()) return

    setIsSending(true)
    try {
      const sentMessage = await apiClient.sendMessage(selectedMatch, newMessage.trim())
      setMessages([...messages, sentMessage])
      setNewMessage('')
    } catch (err: any) {
      console.error('Failed to send message:', err)
      setError('Failed to send message')
    } finally {
      setIsSending(false)
    }
  }

  if (isLoading && selectedMatch === null) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-brand-rose/30 border-t-brand-rose rounded-full animate-spin mx-auto" />
          <p className="text-white/60">Loading messages...</p>
        </div>
      </div>
    )
  }

  if (selectedMatch) {
    const conversation = conversations.find(c => c.id === selectedMatch)
    
    return (
      <div className="min-h-screen bg-brand-dark pb-20">
        {/* Header */}
        <header className="bg-brand-dark-secondary border-b border-gray-800 sticky top-0 z-10 py-4 px-5">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSelectedMatch(null)}
              className="p-2 hover:bg-white/5 rounded-lg transition"
            >
              <ArrowLeft className="w-6 h-6 text-white" />
            </button>
            <div>
              <h1 className="text-lg font-syne font-bold text-white">
                {conversation?.matched_user_alias}
              </h1>
            </div>
            <div className="w-10" />
          </div>
        </header>

        {/* Messages */}
        <div className="flex flex-col h-[calc(100vh-120px)] p-5">
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <MessageCircle className="w-12 h-12 text-white/20 mx-auto mb-4" />
                  <p className="text-white/60">No messages yet. Start the conversation!</p>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.is_own_message ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg ${
                      msg.is_own_message
                        ? 'bg-brand-rose text-white'
                        : 'bg-brand-dark-secondary text-white/80'
                    }`}
                  >
                    {!msg.is_own_message && (
                      <p className="text-xs text-white/60 mb-1">{msg.sender_alias}</p>
                    )}
                    <p className="text-sm">{msg.content}</p>
                    <p className="text-xs text-white/40 mt-1">
                      {new Date(msg.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form onSubmit={handleSendMessage} className="flex gap-3">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              disabled={isSending}
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-brand-rose focus:bg-white/10 transition disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isSending || !newMessage.trim()}
              className="bg-brand-rose hover:bg-brand-rose/80 disabled:bg-brand-rose/50 text-white rounded-lg px-4 py-3 transition flex items-center gap-2"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    )
  }

  // Conversations list
    // Conversations list
  return (
    <div className="min-h-screen bg-brand-dark pb-20">
      {/* Header */}
      <header className="bg-brand-dark-secondary border-b border-gray-800 sticky top-0 z-10 py-4 px-5">
        <h1 className="text-2xl font-syne font-bold text-white">Messages</h1>
      </header>

      {/* Conversations List */}
      {error && (
        <div className="p-5">
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 text-red-200 text-sm">
            {error}
          </div>
        </div>
      )}

      {conversations.length === 0 ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <MessageCircle className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <p className="text-white/60">No conversations yet. Start matching!</p>
          </div>
        </div>
      ) : (
        <div className="space-y-2 p-5">
          {conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setSelectedMatch(conv.id)}
              className="w-full text-left p-4 bg-brand-dark-secondary rounded-lg hover:bg-brand-dark-tertiary transition border border-gray-800 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-violet to-brand-gold flex items-center justify-center">
                    <span className="text-white font-syne font-bold">
                      {conv.matched_user_alias.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white">{conv.matched_user_alias}</h3>
                    <p className="text-sm text-white/60 truncate">
                      {conv.last_message || 'No messages yet'}
                    </p>
                  </div>
                </div>
                {conv.unread_count > 0 && (
                  <div className="bg-brand-rose text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-semibold">
                    {conv.unread_count}
                  </div>
                )}
              </div>
              {conv.last_message_time && (
                <p className="text-xs text-white/40">
                  {new Date(conv.last_message_time).toLocaleTimeString()}
                </p>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
