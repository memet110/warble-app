'use client'

import { format } from 'date-fns'
import { UserCircle } from 'lucide-react'
import React from 'react'

interface MessageItemProps {
  message: {
    id: string
    content: string
    created_at: string
    user_id: string
    user_profiles?: {
      email?: string
      raw_user_meta_data?: {
        display_name?: string
        username?: string
      }
    } | null
  }
  userColor?: string
  userLevel?: number
}

export function MessageItem({ message, userColor, userLevel }: MessageItemProps) {
  const meta = message.user_profiles?.raw_user_meta_data
  const displayName = meta?.display_name || message.user_profiles?.email?.split('@')[0] || 'Unknown User'
  
  const time = new Date(message.created_at)

  const renderContent = (text: string) => {
    // Regex for matching emojis
    const emojiRegexOnly = /^(\p{Emoji_Presentation}|\p{Emoji}\uFE0F|\s)+$/u
    const isOnlyEmoji = emojiRegexOnly.test(text.trim())
  
    if (isOnlyEmoji) {
      return <span className="text-5xl leading-tight inline-block py-1">{text}</span>
    }
  
    // Split text by emojis to make them slightly larger in mixed text
    const parts = text.split(/(\p{Emoji_Presentation}|\p{Emoji}\uFE0F)/gu)
    return parts.map((part, i) => {
      if (/^(\p{Emoji_Presentation}|\p{Emoji}\uFE0F)$/u.test(part)) {
        return (
          <span key={i} className="text-[1.25em] align-middle inline-block px-[1px]">
            {part}
          </span>
        )
      }
      return <React.Fragment key={i}>{part}</React.Fragment>
    })
  }

  return (
    <div className="flex gap-4 p-4 hover:bg-white/5 transition-colors group">
      <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mt-0.5">
        <UserCircle className="w-6 h-6 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="font-semibold" style={{ color: userColor || 'inherit' }}>{displayName}</span>
          {userLevel !== undefined && (
            <span className="text-[10px] bg-primary/20 text-primary-foreground px-1.5 py-0.5 rounded-full font-bold">
              Lvl {userLevel}
            </span>
          )}
          <span className="text-xs text-secondary-foreground ml-1">
            {format(time, 'MMM d, h:mm a')}
          </span>
        </div>
        <div className="text-secondary-foreground text-sm leading-relaxed whitespace-pre-wrap break-words">
          {renderContent(message.content)}
        </div>
      </div>
    </div>
  )
}
