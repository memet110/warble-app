'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, PlusCircle, Settings, LogOut, Sparkles, Trophy } from 'lucide-react'
import { useModalStore } from '@/hooks/useModalStore'
import { leaveServer } from '@/app/channels/actions'

interface ServerHeaderProps {
  server: { id: string; name: string; owner_id: string; subscription_plan_id?: string }
  userId: string
  canManageServer?: boolean
}

export function ServerHeader({ server, userId, canManageServer }: ServerHeaderProps) {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()
  const { onOpen } = useModalStore()
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const isOwner = server.owner_id === userId

  const handleLeaveServer = async () => {
    const confirmLeave = window.confirm('Are you sure you want to leave this server?')
    if (confirmLeave) {
      const result = await leaveServer(server.id)
      if (!result?.error) {
        router.push('/channels')
      }
    }
  }

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-14 flex items-center justify-between px-4 font-bold border-b border-white/5 shadow-sm hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2 truncate">
          <span className="truncate">{server.name}</span>
          {server.subscription_plan_id && server.subscription_plan_id !== 'free' && (
            <Sparkles className="w-4 h-4 text-fuchsia-400 shrink-0" />
          )}
        </div>
        <ChevronDown className="w-4 h-4 text-secondary-foreground" />
      </button>

      {isOpen && (
        <div className="absolute top-[60px] left-2 right-2 bg-black border border-white/10 rounded-md shadow-xl py-2 z-50">
          <button 
            onClick={() => { setIsOpen(false); onOpen('serverBoost', { serverId: server.id, serverName: server.name }) }}
            className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-fuchsia-500/20 text-fuchsia-400 hover:text-fuchsia-300 transition-colors font-medium"
          >
            <span>Server Boost</span>
            <Sparkles className="w-4 h-4" />
          </button>
          
          <button 
            onClick={() => { setIsOpen(false); onOpen('leaderboard', { serverId: server.id, serverName: server.name }) }}
            className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-yellow-500/20 text-yellow-500 hover:text-yellow-400 transition-colors font-medium"
          >
            <span>Leaderboard</span>
            <Trophy className="w-4 h-4" />
          </button>
          
          <div className="h-px bg-white/10 my-1 mx-2" />

          {canManageServer && (
            <>
              <button 
                onClick={() => { setIsOpen(false); onOpen('serverSettings', { serverId: server.id, serverName: server.name }) }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-primary/20 text-secondary-foreground hover:text-white transition-colors"
              >
                <span>Server Settings</span>
                <Settings className="w-4 h-4" />
              </button>
              <button 
                onClick={() => { setIsOpen(false); onOpen('createChannel', { serverId: server.id, serverName: server.name }) }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-primary/20 text-secondary-foreground hover:text-white transition-colors"
              >
                <span>Create Channel</span>
                <PlusCircle className="w-4 h-4" />
              </button>
              <div className="h-px bg-white/10 my-1 mx-2" />
            </>
          )}
          
          {!isOwner && (
            <button 
              onClick={() => { setIsOpen(false); handleLeaveServer(); }}
              className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors"
            >
              <span>Leave Server</span>
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
