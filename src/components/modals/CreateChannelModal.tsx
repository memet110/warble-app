'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useModalStore } from '@/hooks/useModalStore'
import { createChannel } from '@/app/channels/actions'
import { X, Hash, Mic } from 'lucide-react'

export function CreateChannelModal() {
  const { isOpen, type, data, onClose } = useModalStore()
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const isModalOpen = isOpen && type === 'createChannel'
  
  if (!isModalOpen) return null

  const handleCreate = async (formData: FormData) => {
    if (!data.serverId) return
    setIsPending(true)
    setError(null)
    
    const result = await createChannel(data.serverId, formData)
    
    if (result?.error) {
      setError(result.error)
      setIsPending(false)
    } else {
      onClose()
      setIsPending(false)
      router.refresh()
      if (result?.data?.id) {
        router.push(`/channels/${data.serverId}/${result.data.id}`)
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-secondary border border-white/10 rounded-2xl w-full max-w-md overflow-hidden relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-secondary-foreground hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
        <div className="p-6 text-center">
          <h2 className="text-2xl font-bold mb-2">Create Channel</h2>
          <p className="text-sm text-secondary-foreground">in {data.serverName || 'this server'}</p>
        </div>
        
        <form action={handleCreate} className="p-6 pt-0 flex flex-col gap-5">
          {error && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</div>}
          
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Channel Type</label>
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-3 p-3 rounded-lg bg-background/50 hover:bg-background border border-white/5 cursor-pointer transition-colors group has-[:checked]:bg-primary/10 has-[:checked]:border-primary/50">
                <input type="radio" name="type" value="text" defaultChecked className="hidden" />
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground group-has-[:checked]:text-primary">
                  <Hash className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-sm">Text Channel</div>
                  <div className="text-xs text-secondary-foreground">Send messages, images, GIFs, and opinions.</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-lg bg-background/50 hover:bg-background border border-white/5 cursor-pointer transition-colors group has-[:checked]:bg-primary/10 has-[:checked]:border-primary/50">
                <input type="radio" name="type" value="voice" className="hidden" />
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground group-has-[:checked]:text-primary">
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-sm">Voice Channel</div>
                  <div className="text-xs text-secondary-foreground">Hang out together with voice, video, and screen share.</div>
                </div>
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 mt-2">
            <label className="text-xs font-semibold text-secondary-foreground uppercase tracking-wider" htmlFor="name">Channel Name</label>
            <div className="relative">
              <Hash className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-secondary-foreground" />
              <input 
                id="name" 
                name="name" 
                type="text" 
                required 
                className="w-full bg-background border border-white/5 rounded-lg py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:border-primary transition-colors" 
                placeholder="new-channel" 
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-4">
            <button type="button" onClick={onClose} className="text-sm font-medium px-4 py-2 text-secondary-foreground hover:text-white transition-colors">Cancel</button>
            <button type="submit" disabled={isPending} className="bg-primary text-primary-foreground font-semibold px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50">
              {isPending ? 'Creating...' : 'Create Channel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
