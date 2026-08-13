'use client'

import { Plus } from 'lucide-react'
import { useModalStore } from '@/hooks/useModalStore'

interface CreateChannelButtonProps {
  serverId: string
  serverName: string
}

export function CreateChannelButton({ serverId, serverName }: CreateChannelButtonProps) {
  const { onOpen } = useModalStore()

  return (
    <button 
      onClick={() => onOpen('createChannel', { serverId, serverName })}
      className="opacity-0 group-hover:opacity-100 cursor-pointer hover:text-white transition-opacity"
      title="Create Channel"
    >
      <Plus className="w-3.5 h-3.5" />
    </button>
  )
}
