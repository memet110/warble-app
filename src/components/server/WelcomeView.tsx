'use client'

import { useState } from 'react'
import { Link2, RefreshCw, Copy, Check, Edit3, Save } from 'lucide-react'
import { generateNewInviteLink, updateWelcomeMessage } from '@/app/channels/actions'
import { useRouter } from 'next/navigation'

interface WelcomeViewProps {
  server: {
    id: string
    name: string
    owner_id: string
    invite_code: string
    welcome_message: string | null
  }
  userId: string
}

export function WelcomeView({ server, userId }: WelcomeViewProps) {
  const isOwner = server.owner_id === userId
  const router = useRouter()
  
  const [isCopied, setIsCopied] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [welcomeText, setWelcomeText] = useState(server.welcome_message || `Welcome to ${server.name}!`)

  const inviteUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/invite/${server.invite_code}`

  const handleCopy = async () => {
    await navigator.clipboard.writeText(inviteUrl)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  const handleGenerateNewLink = async () => {
    setIsGenerating(true)
    const result = await generateNewInviteLink(server.id)
    setIsGenerating(false)
    if (!result?.error) {
      router.refresh()
    }
  }

  const handleSaveMessage = async () => {
    setIsSaving(true)
    const formData = new FormData()
    formData.append('welcome_message', welcomeText)
    const result = await updateWelcomeMessage(server.id, formData)
    setIsSaving(false)
    if (!result?.error) {
      setIsEditing(false)
      router.refresh()
    }
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-background">
      {/* Left Column: Invite Area */}
      <div className="w-full md:w-1/2 p-8 border-r border-white/5 flex flex-col items-center justify-center gap-6 relative">
        <div className="absolute top-0 left-0 w-full h-[300px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mb-2 z-10">
          <Link2 className="w-10 h-10 text-primary" />
        </div>
        
        <div className="text-center z-10">
          <h2 className="text-2xl font-bold mb-2 text-white">Invite Friends</h2>
          <p className="text-sm text-secondary-foreground">Share this link with others to grant them access to this server.</p>
        </div>

        <div className="w-full max-w-md bg-secondary/80 backdrop-blur-md border border-white/10 rounded-xl p-5 flex flex-col gap-4 shadow-2xl relative overflow-hidden z-10">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-purple-500" />
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-secondary-foreground uppercase tracking-wider">Server Invite Link</label>
            <div className="flex gap-2 mt-1">
              <input 
                type="text" 
                readOnly 
                value={inviteUrl} 
                className="flex-1 bg-background/50 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:border-primary/50 text-white/90 selection:bg-primary/30" 
              />
              <button 
                onClick={handleCopy}
                className="bg-primary hover:bg-primary/90 text-primary-foreground p-2.5 rounded-lg transition-colors flex items-center justify-center min-w-[44px] shadow-lg shadow-primary/20"
                title="Copy Link"
              >
                {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
          
          {isOwner && (
            <button 
              onClick={handleGenerateNewLink}
              disabled={isGenerating}
              className="mt-2 text-xs font-semibold text-secondary-foreground hover:text-white transition-colors flex items-center justify-center gap-2 w-full py-2 bg-white/5 hover:bg-white/10 rounded-md"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating ? 'Generating...' : 'Generate a new link'}
            </button>
          )}
        </div>
      </div>

      {/* Right Column: Welcome Message Area */}
      <div className="w-full md:w-1/2 p-8 flex flex-col relative">
        <div className="absolute top-0 right-0 w-full h-[300px] bg-purple-500/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5 z-10">
          <h2 className="text-xl font-bold text-white">Welcome Message</h2>
          {isOwner && !isEditing && (
            <button 
              onClick={() => setIsEditing(true)}
              className="text-sm font-semibold text-secondary-foreground hover:text-white flex items-center gap-1.5 transition-colors bg-white/5 px-3 py-1.5 rounded-md hover:bg-white/10"
            >
              <Edit3 className="w-4 h-4" />
              Edit Message
            </button>
          )}
        </div>

        <div className="flex-1 z-10">
          {isEditing ? (
            <div className="flex flex-col h-full gap-4 animate-in fade-in zoom-in-95 duration-200">
              <textarea 
                value={welcomeText}
                onChange={(e) => setWelcomeText(e.target.value)}
                className="w-full flex-1 min-h-[300px] bg-secondary/80 border border-white/10 rounded-xl p-5 text-sm focus:outline-none focus:border-primary/50 resize-none text-white/90 leading-relaxed shadow-inner"
                placeholder="Write a welcome message for your community..."
              />
              <div className="flex justify-end gap-3 pt-2">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-2 text-sm font-bold text-secondary-foreground hover:text-white transition-colors bg-white/5 hover:bg-white/10 rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveMessage}
                  disabled={isSaving}
                  className="px-6 py-2 text-sm font-bold bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg transition-colors flex items-center gap-2 shadow-lg shadow-primary/20"
                >
                  {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full h-full bg-secondary/30 border border-white/5 rounded-xl p-6 text-[15px] text-white/80 leading-relaxed whitespace-pre-wrap shadow-sm overflow-y-auto hidden-scrollbar">
              {server.welcome_message || `Welcome to ${server.name}!\n\nThis is a brand new server ready for you and your friends to hang out. Feel free to explore the channels on the left, start a conversation, or hop into voice.`}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
