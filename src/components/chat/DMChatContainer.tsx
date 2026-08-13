'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import { MessageItem } from './MessageItem'
import { DMMessageInput } from './DMMessageInput'
import { UserCircle } from 'lucide-react'

interface DMChatContainerProps {
  conversationId: string
  otherUserName: string
  initialMessages: any[]
}

export function DMChatContainer({ conversationId, otherUserName, initialMessages }: DMChatContainerProps) {
  const [messages, setMessages] = useState<any[]>(initialMessages)
  const supabase = createClient()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    setMessages(initialMessages)
    
    // Subscribe to realtime messages for this conversation
    const channel = supabase
      .channel(`realtime:direct_messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        async (payload) => {
          // Fetch the user data for the new message
          const { data: userProfile } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', payload.new.user_id)
            .single()
            
          const newMessage = {
            ...payload.new,
            user_profiles: userProfile || null
          }
            
          setMessages((prev) => {
            // Deduplicate if we already have this message from optimistic UI
            const exists = prev.findIndex(m => m.id === newMessage.id)
            if (exists >= 0) {
              const updated = [...prev]
              updated[exists] = newMessage // Replace optimistic with real
              return updated
            }
            return [...prev, newMessage]
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [conversationId, initialMessages, supabase])

  const handleOptimisticMessage = (message: any) => {
    setMessages(prev => {
      if (prev.some(m => m.id === message.id)) return prev
      return [...prev, message]
    })
  }

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-background/50 h-full overflow-hidden relative">
      
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto hidden-scrollbar flex flex-col p-4">
        <div className="mt-auto flex flex-col justify-end min-h-full">
          {/* Conversation Welcome Banner */}
          <div className="mb-8 mt-4 px-4 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mb-4 border border-white/5 shadow-sm overflow-hidden">
              <UserCircle className="w-16 h-16 text-secondary-foreground" />
            </div>
            <h1 className="text-3xl font-bold mb-2 text-foreground">{otherUserName}</h1>
            <p className="text-secondary-foreground text-sm">
              This is the beginning of your direct message history with @{otherUserName}.
            </p>
          </div>
          
          <div className="flex flex-col gap-1">
            {messages.map((message) => (
              <div key={message.id} className={message.isOptimistic ? 'opacity-70' : ''}>
                <MessageItem message={message} />
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Input Area */}
      <DMMessageInput 
        conversationId={conversationId} 
        otherUserName={otherUserName} 
        onOptimisticMessage={handleOptimisticMessage} 
      />
    </div>
  )
}
