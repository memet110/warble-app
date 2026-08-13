'use client'

import { useVoiceStore } from '@/hooks/useVoiceStore'
import { Volume2, Settings } from 'lucide-react'
import { useRouter, useParams } from 'next/navigation'
import { useModalStore } from '@/hooks/useModalStore'
import { useParticipants } from "@livekit/components-react";
import { VoiceParticipantItem } from './VoiceParticipantItem';

interface VoiceChannelItemProps {
  channel: {
    id: string
    name: string
  }
  serverId: string
  isOwner?: boolean
}

export function VoiceChannelItem({ channel, serverId, isOwner }: VoiceChannelItemProps) {
  const { activeVoiceChannelId, token, isConnecting, connect } = useVoiceStore()
  const params = useParams()
  const router = useRouter()
  const { onOpen } = useModalStore()
  
  const allParticipants = useParticipants();
  
  const isActiveChannel = activeVoiceChannelId === channel.id && !!token
  const isViewingChannel = params.channelId === channel.id

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    // Connect to voice channel and navigate to the page
    connect(channel.id, serverId)
    router.push(`/channels/${serverId}/${channel.id}`)
  }

  return (
    <div className="flex flex-col">
      <div 
        onClick={handleClick}
        className={`group flex items-center justify-between rounded hover:bg-white/5 cursor-pointer transition-colors ${isViewingChannel ? 'bg-white/10 text-foreground' : 'text-secondary-foreground hover:text-foreground'}`}
      >
        <div className="flex-1 flex items-center gap-2 px-2 py-1.5 min-w-0">
          <Volume2 className={`w-4 h-4 shrink-0 ${isActiveChannel ? 'text-green-400' : ''}`} />
          <span className={`font-medium text-sm truncate ${isActiveChannel ? 'text-green-400' : ''}`}>
            {channel.name}
          </span>
        </div>
        
        {isOwner && (
          <button 
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onOpen('editChannel', { serverId, channelId: channel.id, channelName: channel.name })
            }}
            className="w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:text-white transition-all mr-1 shrink-0 text-secondary-foreground"
            title="Edit Channel"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {(isActiveChannel || (isConnecting && activeVoiceChannelId === channel.id)) && (
        <div className="pl-8 pr-2 py-1 flex flex-col gap-1.5 mt-0.5">
          {isConnecting ? (
             <div className="text-[11px] text-secondary-foreground/50">Connecting...</div>
          ) : allParticipants.length === 0 ? (
             <div className="text-[11px] text-secondary-foreground/50">Empty</div>
          ) : (
            allParticipants.map((p) => (
              <VoiceParticipantItem key={p.identity} participant={p} />
            ))
          )}
        </div>
      )}
    </div>
  );
}
