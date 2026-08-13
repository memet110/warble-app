'use client'

import { useState, useRef, useEffect } from 'react'
import { PlusCircle, Smile, ArrowUp } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import EmojiPicker, { Theme } from 'emoji-picker-react'
import { useVoiceStore } from '@/hooks/useVoiceStore'
import { TrackToggle } from '@livekit/components-react'
import { Track } from 'livekit-client'

import { addXpForMessage } from '@/app/channels/xp-actions'

interface MessageInputProps {
  serverId: string
  channelId: string
  channelName: string
  onOptimisticMessage?: (message: any) => void
}

export function MessageInput({ serverId, channelId, channelName, onOptimisticMessage }: MessageInputProps) {
  const [content, setContent] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const emojiRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()
  
  const { activeVoiceChannelId } = useVoiceStore()
  const isVoiceActive = activeVoiceChannelId === channelId

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (emojiRef.current && !emojiRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!content.trim() || isPending) return

    setIsPending(true)
    const messageToSend = content
    setContent('')
    setShowEmojiPicker(false)

    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      setIsPending(false)
      return
    }

    const messageId = crypto.randomUUID()
    
    if (onOptimisticMessage) {
      onOptimisticMessage({
        id: messageId,
        channel_id: channelId,
        user_id: user.id,
        content: messageToSend.trim(),
        created_at: new Date().toISOString(),
        user_profiles: {
          email: user.email,
          raw_user_meta_data: user.user_metadata,
        },
        isOptimistic: true
      })
    }
    
    setIsPending(false)

    const { error } = await supabase
      .from('messages')
      .insert({
        id: messageId,
        channel_id: channelId,
        user_id: user.id,
        content: messageToSend.trim()
      })
    
    if (error) {
      console.error(error)
    } else {
      // Add XP
      await addXpForMessage(serverId, user.id)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const onEmojiClick = (emojiObject: any) => {
    setContent(prev => prev + emojiObject.emoji)
  }

  return (
    <div className="p-4 bg-background w-full relative">
      <form 
        ref={formRef}
        onSubmit={handleSubmit}
        className="bg-secondary/80 rounded-2xl flex items-end p-2 px-3 gap-2 border border-white/5 focus-within:border-white/20 transition-colors relative shadow-sm"
      >
        <div className="flex items-center gap-1 mb-1" ref={emojiRef}>
          <button 
            type="button" 
            className="p-2 hover:bg-white/10 rounded-full text-secondary-foreground hover:text-white transition-colors"
          >
            <PlusCircle className="w-6 h-6" />
          </button>

          <button 
            type="button" 
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-2 hover:bg-white/10 rounded-full text-secondary-foreground hover:text-amber-400 transition-colors relative"
          >
            <Smile className="w-6 h-6" />
          </button>
          
          {showEmojiPicker && (
            <div className="absolute bottom-full left-0 mb-4 z-50 shadow-2xl">
              <EmojiPicker 
                theme={Theme.DARK} 
                onEmojiClick={onEmojiClick}
                autoFocusSearch={false}
              />
            </div>
          )}
        </div>
        
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Message #${channelName}`}
          className="flex-1 bg-transparent border-none focus:outline-none resize-none py-3 min-h-[48px] max-h-[50vh] text-foreground text-sm hidden-scrollbar"
          rows={1}
          disabled={isPending}
        />

        <div className="flex items-center gap-1 mb-1 pr-1">
          {/* LiveKit Voice Controls */}
          {isVoiceActive && (
            <div className="flex items-center gap-1 mr-2 bg-black/20 rounded-full px-2 py-1 border border-white/5">
              <TrackToggle source={Track.Source.Microphone} className="!w-8 !h-8 !p-1.5 hover:bg-white/10 !rounded-full !transition-colors !bg-transparent" />
              <TrackToggle source={Track.Source.Camera} className="!w-8 !h-8 !p-1.5 hover:bg-white/10 !rounded-full !transition-colors !bg-transparent" />
              <TrackToggle source={Track.Source.ScreenShare} className="!w-8 !h-8 !p-1.5 hover:bg-white/10 !rounded-full !transition-colors !bg-transparent" />
            </div>
          )}

          <button 
            type="submit" 
            disabled={!content.trim() || isPending}
            className="p-2 bg-primary text-primary-foreground rounded-full disabled:opacity-50 disabled:bg-white/10 disabled:text-secondary-foreground hover:bg-primary/90 transition-all active:scale-95 shadow-md flex items-center justify-center"
          >
            <ArrowUp className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </form>
    </div>
  )
}
