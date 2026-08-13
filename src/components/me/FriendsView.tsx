'use client'

import { useState } from 'react'
import { Search, UserPlus, Check, X as XIcon, MessageCircle, Users } from 'lucide-react'
import { sendFriendRequest, acceptFriendRequest, removeFriend, getOrCreateConversation } from '@/app/channels/me/actions'
import { useRouter } from 'next/navigation'

interface Friend {
  id: string
  user_id_1: string
  user_id_2: string
  status: 'pending' | 'accepted'
  created_at: string
  otherUser: {
    id: string
    email: string
    raw_user_meta_data: any
  }
}

export function FriendsView({ friends, currentUserId }: { friends: Friend[], currentUserId: string }) {
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'add'>('all')
  const [tagInput, setTagInput] = useState('')
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const router = useRouter()

  const allFriends = friends.filter(f => f.status === 'accepted')
  const pendingRequests = friends.filter(f => f.status === 'pending')

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tagInput.trim()) return
    
    setIsSubmitting(true)
    setMessage(null)
    
    const result = await sendFriendRequest(tagInput.trim())
    if (result.error) {
      setMessage({ text: result.error, type: 'error' })
    } else {
      setMessage({ text: `Friend request sent to ${tagInput}`, type: 'success' })
      setTagInput('')
    }
    
    setIsSubmitting(false)
  }

  const handleAccept = async (id: string) => {
    await acceptFriendRequest(id)
  }

  const handleRemove = async (id: string) => {
    await removeFriend(id)
  }

  const handleStartDM = async (friendId: string) => {
    const result = await getOrCreateConversation(friendId)
    if (result.data) {
      router.push(`/channels/me/${result.data}`)
    }
  }

  return (
    <div className="flex-1 flex flex-col bg-background relative overflow-hidden">
      {/* Top Header */}
      <div className="h-14 border-b border-white/5 flex items-center gap-6 px-6 shadow-sm z-10 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-2 font-bold border-r border-white/10 pr-6">
          <UserPlus className="w-5 h-5 text-secondary-foreground" />
          Friends
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <button 
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1 rounded-md transition-colors ${activeTab === 'all' ? 'bg-white/10 text-white' : 'text-secondary-foreground hover:bg-white/5 hover:text-white'}`}
          >
            All
          </button>
          <button 
            onClick={() => setActiveTab('pending')}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-2 ${activeTab === 'pending' ? 'bg-white/10 text-white' : 'text-secondary-foreground hover:bg-white/5 hover:text-white'}`}
          >
            Pending
            {pendingRequests.length > 0 && (
              <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{pendingRequests.length}</span>
            )}
          </button>
          <button 
            onClick={() => setActiveTab('add')}
            className={`px-3 py-1 rounded-md transition-colors ${activeTab === 'add' ? 'bg-green-500/20 text-green-400' : 'bg-green-600 text-white hover:bg-green-700'}`}
          >
            Add Friend
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6 flex justify-center">
        <div className="w-full max-w-3xl flex flex-col gap-4">
          
          {/* Add Friend Tab */}
          {activeTab === 'add' && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              <h2 className="text-xl font-bold uppercase tracking-wide">Add Friend</h2>
              <p className="text-sm text-secondary-foreground">You can add a friend with their Warble Tag. It's case sensitive!</p>
              
              <form onSubmit={handleSendRequest} className="relative mt-2">
                <input 
                  type="text" 
                  placeholder="You can add a friend with their Warble Tag. (e.g. admin#abc)" 
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  className="w-full bg-secondary/80 border border-white/10 rounded-xl py-4 pl-4 pr-32 text-sm focus:outline-none focus:border-primary transition-colors text-white placeholder:text-secondary-foreground/50 shadow-inner"
                  required
                />
                <button 
                  type="submit" 
                  disabled={isSubmitting || !tagInput.trim()}
                  className="absolute right-2 top-2 bottom-2 bg-primary text-primary-foreground px-5 rounded-lg text-sm font-semibold transition-colors hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Sending...' : 'Send Friend Request'}
                </button>
              </form>

              {message && (
                <div className={`mt-2 p-3 rounded-lg border text-sm ${message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                  {message.text}
                </div>
              )}
              
              <div className="flex-1 flex flex-col items-center justify-center mt-20 opacity-50">
                <UserPlus className="w-24 h-24 mb-4" />
                <p>Wumpus is waiting on friends. You don't have to though!</p>
              </div>
            </div>
          )}

          {/* Pending Requests Tab */}
          {activeTab === 'pending' && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              <h2 className="text-sm font-bold text-secondary-foreground uppercase tracking-wider mb-2">
                Pending — {pendingRequests.length}
              </h2>
              {pendingRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center mt-20 opacity-50">
                  <div className="w-32 h-32 bg-secondary rounded-full mb-4 flex items-center justify-center">
                    <UserPlus className="w-12 h-12" />
                  </div>
                  <p>There are no pending friend requests. Here's Wumpus for now.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {pendingRequests.map(req => {
                    const isIncoming = req.user_id_2 === currentUserId;
                    return (
                      <div key={req.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors border-t border-white/5 group cursor-pointer">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center relative">
                            <span className="text-primary font-bold">{req.otherUser.email.charAt(0).toUpperCase()}</span>
                            {isIncoming && <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-[10px] px-1 rounded-sm">NEW</div>}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-semibold text-white/90">{req.otherUser.raw_user_meta_data?.display_name || req.otherUser.email.split('@')[0]}</span>
                            <span className="text-xs text-secondary-foreground">
                              {isIncoming ? 'Incoming Friend Request' : 'Outgoing Friend Request'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {isIncoming && (
                            <button 
                              onClick={() => handleAccept(req.id)}
                              className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-green-400 hover:text-white hover:bg-green-500 transition-colors"
                              title="Accept"
                            >
                              <Check className="w-5 h-5" />
                            </button>
                          )}
                          <button 
                            onClick={() => handleRemove(req.id)}
                            className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-red-400 hover:text-white hover:bg-red-500 transition-colors"
                            title={isIncoming ? "Ignore" : "Cancel Request"}
                          >
                            <XIcon className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* All Friends Tab */}
          {activeTab === 'all' && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              <h2 className="text-sm font-bold text-secondary-foreground uppercase tracking-wider mb-2">
                All Friends — {allFriends.length}
              </h2>
              {allFriends.length === 0 ? (
                <div className="flex flex-col items-center justify-center mt-20 opacity-50">
                  <div className="w-32 h-32 bg-secondary rounded-full mb-4 flex items-center justify-center">
                    <Users className="w-12 h-12" />
                  </div>
                  <p>Wumpus is waiting on friends. You don't have to though!</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {allFriends.map(friend => (
                    <div key={friend.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors border-t border-white/5 group cursor-pointer">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center relative">
                          <span className="text-primary font-bold">{friend.otherUser.email.charAt(0).toUpperCase()}</span>
                          <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-background" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-white/90">{friend.otherUser.raw_user_meta_data?.display_name || friend.otherUser.email.split('@')[0]}</span>
                          <span className="text-xs text-secondary-foreground">Online</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleStartDM(friend.otherUser.id)}
                          className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground hover:text-white hover:bg-primary transition-colors"
                          title="Message"
                        >
                          <MessageCircle className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleRemove(friend.id)}
                          className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-red-400 hover:text-white hover:bg-red-500 transition-colors"
                          title="Remove Friend"
                        >
                          <XIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
