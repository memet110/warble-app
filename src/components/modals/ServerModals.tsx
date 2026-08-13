'use client'

import { useState } from 'react'
import { createServer, joinServer } from '@/app/channels/actions'
import { X, Plus, Compass } from 'lucide-react'

export function ServerModals() {
  const [activeModal, setActiveModal] = useState<'create' | 'join' | null>(null)
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleCreate = async (formData: FormData) => {
    setIsPending(true)
    setError(null)
    const result = await createServer(formData)
    if (result?.error) {
      setError(result.error)
      setIsPending(false)
    } else {
      setActiveModal(null)
      setIsPending(false)
    }
  }

  const handleJoin = async (formData: FormData) => {
    setIsPending(true)
    setError(null)
    const result = await joinServer(formData)
    if (result?.error) {
      setError(result.error)
      setIsPending(false)
    } else {
      setActiveModal(null)
      setIsPending(false)
    }
  }

  return (
    <>
      <div className="w-12 h-12 rounded-2xl bg-secondary-foreground/10 flex items-center justify-center hover:rounded-xl hover:bg-accent hover:text-black transition-all duration-300 cursor-pointer text-accent group relative" onClick={() => setActiveModal('create')}>
        <Plus className="w-6 h-6" />
        <div className="absolute left-16 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
          Create Server
        </div>
      </div>
      
      <div className="w-12 h-12 rounded-2xl bg-secondary-foreground/10 flex items-center justify-center hover:rounded-xl hover:bg-accent hover:text-black transition-all duration-300 cursor-pointer text-accent group relative" onClick={() => setActiveModal('join')}>
        <Compass className="w-6 h-6" />
        <div className="absolute left-16 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
          Join Server
        </div>
      </div>

      {activeModal === 'create' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-secondary border border-white/10 rounded-2xl w-full max-w-md overflow-hidden relative shadow-2xl">
            <button onClick={() => setActiveModal(null)} className="absolute top-4 right-4 text-secondary-foreground hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <div className="p-6 text-center">
              <h2 className="text-2xl font-bold mb-2">Create Your Space</h2>
              <p className="text-sm text-secondary-foreground">Give your new server a personality with a name.</p>
            </div>
            
            <form action={handleCreate} className="p-6 pt-0 flex flex-col gap-4">
              {error && <div className="text-red-400 text-sm bg-red-500/10 p-2 rounded">{error}</div>}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-secondary-foreground uppercase" htmlFor="name">Server Name</label>
                <input id="name" name="name" type="text" required className="bg-background border border-white/5 rounded p-2.5 text-sm focus:outline-none focus:border-primary transition-colors" placeholder="My Awesome Server" />
              </div>
              <div className="flex justify-between items-center mt-4">
                <button type="button" onClick={() => setActiveModal(null)} className="text-sm text-secondary-foreground hover:underline">Back</button>
                <button type="submit" disabled={isPending} className="bg-primary text-primary-foreground font-semibold px-6 py-2 rounded hover:bg-primary/90 transition-colors disabled:opacity-50">
                  {isPending ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === 'join' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-secondary border border-white/10 rounded-2xl w-full max-w-md overflow-hidden relative shadow-2xl">
            <button onClick={() => setActiveModal(null)} className="absolute top-4 right-4 text-secondary-foreground hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <div className="p-6 text-center">
              <h2 className="text-2xl font-bold mb-2">Join a Server</h2>
              <p className="text-sm text-secondary-foreground">Enter an invite code or link to join an existing community.</p>
            </div>
            
            <form action={handleJoin} className="p-6 pt-0 flex flex-col gap-4">
              {error && <div className="text-red-400 text-sm bg-red-500/10 p-2 rounded">{error}</div>}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-secondary-foreground uppercase" htmlFor="inviteCode">Invite Link or Code</label>
                <input id="inviteCode" name="inviteCode" type="text" required className="bg-background border border-white/5 rounded p-2.5 text-sm focus:outline-none focus:border-primary transition-colors" placeholder="e.g. ABCDEF or warble.com/invite/ABCDEF" />
              </div>
              <div className="flex justify-between items-center mt-4">
                <button type="button" onClick={() => setActiveModal(null)} className="text-sm text-secondary-foreground hover:underline">Back</button>
                <button type="submit" disabled={isPending} className="bg-primary text-primary-foreground font-semibold px-6 py-2 rounded hover:bg-primary/90 transition-colors disabled:opacity-50">
                  {isPending ? 'Joining...' : 'Join Server'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
