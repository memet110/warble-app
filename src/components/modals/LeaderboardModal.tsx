'use client'

import { useEffect, useState } from 'react'
import { useModalStore } from '@/hooks/useModalStore'
import { X, Trophy, Medal, Crown } from 'lucide-react'
import { fetchLeaderboard } from '@/app/channels/xp-actions'

export function LeaderboardModal() {
  const { isOpen, type, data, onClose } = useModalStore()
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const isModalOpen = isOpen && type === 'leaderboard'
  const { serverId, serverName } = data

  useEffect(() => {
    if (isModalOpen && serverId) {
      setLoading(true)
      fetchLeaderboard(serverId).then((res) => {
        if (res.data) setLeaderboard(res.data)
        setLoading(false)
      })
    }
  }, [isModalOpen, serverId])

  if (!isModalOpen) return null

  const getRankIcon = (index: number) => {
    if (index === 0) return <Crown className="w-5 h-5 text-yellow-400" />
    if (index === 1) return <Medal className="w-5 h-5 text-gray-300" />
    if (index === 2) return <Medal className="w-5 h-5 text-amber-700" />
    return <span className="w-5 h-5 flex items-center justify-center font-bold text-secondary-foreground">{index + 1}</span>
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-background border border-white/10 w-full max-w-md rounded-2xl shadow-2xl flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 to-amber-500/10 pointer-events-none" />
          <div className="flex items-center gap-2 relative z-10">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <h2 className="text-lg font-bold text-foreground">Server Leaderboard</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-secondary-foreground hover:text-white hover:bg-white/10 transition-colors relative z-10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 overflow-y-auto hidden-scrollbar">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center py-8 text-secondary-foreground">
              No activity yet. Be the first to earn XP!
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {leaderboard.map((user, index) => {
                const meta = user.user_profiles?.raw_user_meta_data
                const displayName = meta?.display_name || user.user_profiles?.email?.split('@')[0] || 'Unknown'
                const isTop3 = index < 3
                
                return (
                  <div key={user.user_id} className={`flex items-center justify-between p-3 rounded-lg border ${isTop3 ? 'bg-white/5 border-white/10' : 'bg-transparent border-transparent'} hover:bg-white/5 transition-colors`}>
                    <div className="flex items-center gap-3">
                      <div className="w-6 flex justify-center">
                        {getRankIcon(index)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-sm">{displayName}</span>
                        <span className="text-xs text-secondary-foreground">Lvl {user.level} • {user.xp} XP</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
