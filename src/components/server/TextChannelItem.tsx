'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Hash, Settings } from 'lucide-react'
import { useModalStore } from '@/hooks/useModalStore'

interface TextChannelItemProps {
  channel: { id: string; name: string }
  serverId: string
  isOwner: boolean
}

export function TextChannelItem({ channel, serverId, isOwner }: TextChannelItemProps) {
  const params = useParams()
  const isActive = params.channelId === channel.id
  const { onOpen } = useModalStore()

  return (
    <div className={`group flex items-center justify-between rounded hover:bg-white/5 cursor-pointer transition-colors ${isActive ? 'bg-white/10 text-foreground' : 'text-secondary-foreground hover:text-foreground'}`}>
      <Link href={`/channels/${serverId}/${channel.id}`} className="flex-1 flex items-center gap-2 px-2 py-1.5 min-w-0">
        <Hash className="w-4 h-4 shrink-0" />
        <span className="font-medium text-sm truncate">{channel.name}</span>
      </Link>
      
      {isOwner && (
        <button 
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onOpen('editChannel', { serverId, channelId: channel.id, channelName: channel.name })
          }}
          className="w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:text-white transition-all mr-1 shrink-0"
          title="Edit Channel"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}
