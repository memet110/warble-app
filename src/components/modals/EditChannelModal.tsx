'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useModalStore } from '@/hooks/useModalStore'
import { updateChannel, deleteChannel } from '@/app/channels/actions'
import { X, Hash, Trash2 } from 'lucide-react'

export function EditChannelModal() {
  const { isOpen, type, data, onClose } = useModalStore()
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const isModalOpen = isOpen && type === 'editChannel'
  
  useEffect(() => {
    if (isModalOpen) {
      setIsPending(false)
      setIsDeleting(false)
      setIsConfirmingDelete(false)
      setError(null)
    }
  }, [isModalOpen])

  if (!isModalOpen) return null

  const handleUpdate = async (formData: FormData) => {
    if (!data.channelId || !data.serverId) return
    setIsPending(true)
    setError(null)
    
    const result = await updateChannel(data.channelId, data.serverId, formData)
    
    if (result?.error) {
      setError(result.error)
      setIsPending(false)
    } else {
      onClose()
      setIsPending(false)
      router.refresh()
    }
  }

  const handleDelete = async () => {
    if (!data.channelId || !data.serverId) return
    setIsDeleting(true)
    setError(null)
    
    try {
      const result = await deleteChannel(data.channelId, data.serverId)
      if (result?.error) {
        setError(result.error)
        setIsDeleting(false)
        setIsConfirmingDelete(false)
      } else {
        setIsDeleting(false)
        setIsConfirmingDelete(false)
        onClose()
        router.refresh()
        router.push(`/channels/${data.serverId}`)
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred while deleting the channel.')
      setIsDeleting(false)
      setIsConfirmingDelete(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-secondary border border-white/10 rounded-2xl w-full max-w-md overflow-hidden relative shadow-2xl">
        <button onClick={() => { setIsConfirmingDelete(false); onClose(); }} className="absolute top-4 right-4 text-secondary-foreground hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
        <div className="p-6 pb-2">
          <h2 className="text-2xl font-bold mb-1">Edit Channel</h2>
          <p className="text-sm text-secondary-foreground">#{data.channelName}</p>
        </div>
        
        <form action={handleUpdate} className="p-6 flex flex-col gap-5">
          {error && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</div>}
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-secondary-foreground uppercase tracking-wider" htmlFor="name">Channel Name</label>
            <div className="relative">
              <Hash className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-secondary-foreground" />
              <input 
                id="name" 
                name="name" 
                type="text" 
                defaultValue={data.channelName}
                required 
                disabled={isConfirmingDelete}
                className="w-full bg-background border border-white/5 rounded-lg py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:border-primary transition-colors disabled:opacity-50" 
                placeholder="new-channel-name" 
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-4">
            {isConfirmingDelete ? (
              <div className="flex flex-col gap-3 w-full bg-red-500/10 p-4 rounded-xl border border-red-500/20">
                <p className="text-sm text-red-400 font-medium">Are you absolutely sure you want to delete this channel? This action cannot be undone.</p>
                <div className="flex justify-end gap-2">
                  <button 
                    type="button" 
                    onClick={() => setIsConfirmingDelete(false)} 
                    disabled={isDeleting}
                    className="text-sm font-medium px-4 py-2 text-secondary-foreground hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="button" 
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="bg-red-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button 
                  type="button" 
                  onClick={() => setIsConfirmingDelete(true)}
                  disabled={isPending}
                  className="text-sm font-medium px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Channel
                </button>
                <div className="flex gap-3">
                  <button type="button" onClick={onClose} className="text-sm font-medium px-4 py-2 text-secondary-foreground hover:text-white transition-colors">Cancel</button>
                  <button type="submit" disabled={isPending} className="bg-primary text-primary-foreground font-semibold px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50">
                    {isPending ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
