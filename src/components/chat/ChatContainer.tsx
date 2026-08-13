'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import { MessageItem } from './MessageItem'
import { MessageInput } from './MessageInput'
import { useVoiceStore } from '@/hooks/useVoiceStore'
import { useTracks, VideoTrack, useLocalParticipant } from '@livekit/components-react'
import { Track } from 'livekit-client'
import { Maximize2, Minimize2 } from 'lucide-react'

interface ChatContainerProps {
  serverId: string
  channelId: string
  channelName: string
  initialMessages: any[]
  memberColors?: Record<string, string>
  memberLevels?: Record<string, number>
}

export function ChatContainer({ serverId, channelId, channelName, initialMessages, memberColors = {}, memberLevels = {} }: ChatContainerProps) {
  const [messages, setMessages] = useState<any[]>(initialMessages)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const supabase = createClient()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { activeVoiceChannelId } = useVoiceStore()
  const isVoiceActive = activeVoiceChannelId === channelId
  
  // Safe to call anywhere since wrapped in VoiceProvider
  const videoTracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare])
  const hasVideo = isVoiceActive && videoTracks.length > 0
  
  const { localParticipant } = useLocalParticipant()

  const stopScreenShare = async () => {
    if (localParticipant) {
      await localParticipant.setScreenShareEnabled(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    setMessages(initialMessages)
    
    // Subscribe to realtime messages for this channel
    const channel = supabase
      .channel(`realtime:messages:${channelId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `channel_id=eq.${channelId}`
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
  }, [channelId, initialMessages, supabase])

  const handleOptimisticMessage = (message: any) => {
    setMessages(prev => {
      if (prev.some(m => m.id === message.id)) return prev
      return [...prev, message]
    })
  }

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-background/50 h-full overflow-hidden relative">
      
      {/* Custom Video Area */}
      {hasVideo && (
        <div className={`bg-black custom-livekit-theme flex items-center justify-center gap-2 p-2 transition-all duration-300 ${isFullscreen ? 'absolute inset-0 z-50' : 'h-[50vh] min-h-[300px] border-b border-white/5 relative shrink-0'}`}>
           {videoTracks.map((trackRef) => {
             const isLocalScreenShare = trackRef.participant.isLocal && trackRef.source === Track.Source.ScreenShare;

             return (
               <div key={trackRef.publication.trackSid} className="relative flex-1 h-full w-full max-h-full max-w-full rounded-lg overflow-hidden bg-zinc-900 border border-white/5 flex items-center justify-center shadow-lg group">
                  <VideoTrack trackRef={trackRef} className="object-contain w-full h-full" />
                  <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-md text-white text-xs flex items-center gap-2 font-medium shadow-sm border border-white/10">
                     <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center text-[8px]">
                       {trackRef.participant.name?.charAt(0).toUpperCase() || '?'}
                     </div>
                     {trackRef.participant.name || 'Unknown'} {trackRef.source === Track.Source.ScreenShare ? "'s screen" : ""}
                  </div>

                  {isLocalScreenShare && (
                    <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button 
                        onClick={stopScreenShare}
                        className="bg-red-500/90 hover:bg-red-600 text-white px-3 py-1.5 rounded-md text-sm font-medium shadow-md transition-colors flex items-center gap-2"
                      >
                        <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                        Ekran Paylaşımını Durdur
                      </button>
                    </div>
                  )}
               </div>
             )
           })}

           {/* Fullscreen Toggle Button */}
           <button 
             onClick={() => setIsFullscreen(!isFullscreen)} 
             className="absolute top-5 right-5 z-50 bg-black/60 hover:bg-black/80 border border-white/10 p-2.5 rounded-lg text-white transition-all shadow-md active:scale-95 group/btn"
             title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
           >
             {isFullscreen ? <Minimize2 className="w-5 h-5 group-hover/btn:scale-90 transition-transform" /> : <Maximize2 className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />}
           </button>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto hidden-scrollbar flex flex-col p-4">
        <div className="mt-auto flex flex-col justify-end min-h-full">
          {/* Channel Welcome Banner */}
          <div className="mb-8 mt-4 px-4">
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-4 border border-white/5 shadow-sm">
              <span className="text-3xl text-secondary-foreground font-bold">#</span>
            </div>
            <h1 className="text-3xl font-bold mb-2 text-foreground">Welcome to #{channelName}!</h1>
            <p className="text-secondary-foreground text-sm">
              This is the start of the #{channelName} channel.
            </p>
          </div>
          
          <div className="flex flex-col gap-1">
            {messages.map((message) => (
              <div key={message.id} className={message.isOptimistic ? 'opacity-70' : ''}>
                <MessageItem message={message} userColor={memberColors[message.user_id]} userLevel={memberLevels[message.user_id]} />
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Input Area */}
      <MessageInput 
        serverId={serverId}
        channelId={channelId} 
        channelName={channelName} 
        onOptimisticMessage={handleOptimisticMessage} 
      />
    </div>
  )
}
