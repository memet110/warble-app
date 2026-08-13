'use client'

import { useState, useRef, useEffect } from 'react'
import { Copy, Check, LogOut, Settings, Mic, MicOff, Headphones, HeadphonesIcon } from 'lucide-react'
import { logout } from '@/app/auth/actions'
import { useVoiceStore } from '@/hooks/useVoiceStore'
import { useModalStore } from '@/hooks/useModalStore'

interface UserProfilePopoverProps {
  user: {
    email: string
    display_name?: string
    warble_tag?: string
  }
}

export function UserProfilePopover({ user }: UserProfilePopoverProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const popoverRef = useRef<HTMLDivElement>(null)
  
  const { isMuted, isDeafened, toggleMute, toggleDeafen } = useVoiceStore()
  const { onOpen } = useModalStore()

  const displayName = user.display_name || user.email.split('@')[0]
  const tag = user.warble_tag || `${displayName}#???`

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const copyTag = async () => {
    try {
      await navigator.clipboard.writeText(tag)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy text: ', err)
    }
  }

  return (
    <div className="relative" ref={popoverRef}>
      {/* Popover Menu */}
      {isOpen && (
        <div className="absolute bottom-[calc(100%+8px)] left-2 w-[280px] bg-secondary border border-white/10 rounded-xl shadow-2xl p-4 animate-in fade-in slide-in-from-bottom-2 duration-200 z-50">
          <div className="flex flex-col items-center mb-4 pt-2">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center relative mb-3">
              <span className="text-primary font-bold text-2xl">
                {user.email.charAt(0).toUpperCase()}
              </span>
              <div className="absolute bottom-0 right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-secondary" />
            </div>
            <h3 className="font-bold text-lg">{displayName}</h3>
            <p className="text-sm text-secondary-foreground">{tag}</p>
          </div>

          <div className="h-[1px] bg-white/10 w-full my-3" />

          <button 
            onClick={copyTag}
            className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-white/5 rounded-lg transition-colors group text-sm font-medium"
          >
            <span>{copied ? 'Copied!' : 'Copy Username Tag'}</span>
            {copied ? (
              <Check className="w-4 h-4 text-green-400" />
            ) : (
              <Copy className="w-4 h-4 text-secondary-foreground group-hover:text-white transition-colors" />
            )}
          </button>
          
          <div className="h-[1px] bg-white/10 w-full my-3" />
          
          <form action={logout}>
            <button type="submit" className="w-full flex items-center gap-3 px-3 py-2 hover:bg-red-500/10 rounded-lg transition-colors text-sm font-medium text-red-400 hover:text-red-500">
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          </form>
        </div>
      )}

      {/* Profile Bar */}
      <div className="w-full h-14 bg-background/50 border-t border-white/5 flex items-center px-2 flex-shrink-0">
        
        {/* Avatar & Name (Click to open popover) */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="flex flex-1 min-w-0 items-center gap-2 hover:bg-white/5 p-1 rounded-md transition-colors cursor-pointer text-left mr-1"
        >
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center relative flex-shrink-0">
            <span className="text-primary font-bold text-sm">
              {user.email.charAt(0).toUpperCase()}
            </span>
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-background" />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-xs font-bold truncate text-white">
              {displayName}
            </span>
            <span className="text-[10px] text-secondary-foreground truncate">
              {tag}
            </span>
          </div>
        </button>

        {/* Quick Actions (Mic, Deafen, Settings) */}
        <div className="flex items-center gap-0.5 flex-shrink-0">
          <button 
            onClick={toggleMute}
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors group relative"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? (
              <MicOff className="w-[18px] h-[18px] text-red-400" />
            ) : (
              <Mic className="w-[18px] h-[18px] text-zinc-300 group-hover:text-zinc-100" />
            )}
          </button>

          <button 
            onClick={toggleDeafen}
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors group relative"
            title={isDeafened ? "Undeafen" : "Deafen"}
          >
            {isDeafened ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400">
                <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            ) : (
              <Headphones className="w-[18px] h-[18px] text-zinc-300 group-hover:text-zinc-100" />
            )}
          </button>

          <button 
            onClick={() => onOpen('userSettings')}
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors group"
            title="User Settings"
          >
            <Settings className="w-[18px] h-[18px] text-zinc-300 group-hover:text-zinc-100" />
          </button>
        </div>

      </div>
    </div>
  )
}
