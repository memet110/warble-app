'use client'

import { useState } from 'react'
import { Participant, Track, RemoteAudioTrack } from 'livekit-client'
import { Volume2, VolumeX, MicOff } from 'lucide-react'
import { useTrackMutedIndicator } from '@livekit/components-react'

interface VoiceParticipantItemProps {
  participant: Participant
}

export function VoiceParticipantItem({ participant }: VoiceParticipantItemProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [volume, setVolume] = useState(100) // 0 to 100

  // Use LiveKit's hook for reactive mute status
  const { isMuted } = useTrackMutedIndicator({ 
    participant, 
    source: Track.Source.Microphone 
  })

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseInt(e.target.value)
    setVolume(newVol)
    
    // Apply volume to LiveKit track
    const pub = participant.getTrackPublication(Track.Source.Microphone)
    if (pub && pub.track) {
      // For RemoteAudioTrack, setVolume exists
      const audioTrack = pub.track as RemoteAudioTrack
      if (typeof audioTrack.setVolume === 'function') {
        audioTrack.setVolume(newVol / 100)
      }
    }
  }

  const isLocal = participant.isLocal

  return (
    <div className="flex flex-col">
      <button 
        onClick={() => !isLocal && setIsExpanded(!isExpanded)}
        className={`w-full flex items-center gap-2 text-xs text-secondary-foreground hover:text-white transition-colors group ${!isLocal ? 'cursor-pointer' : 'cursor-default'}`}
      >
        <div className="w-5 h-5 rounded-full bg-primary/80 group-hover:bg-primary flex flex-shrink-0 items-center justify-center border border-transparent group-hover:border-white/20 relative">
          <span className="text-[10px] font-bold text-white shadow-sm">
            {participant.name?.charAt(0).toUpperCase() || '?'}
          </span>
          {/* Mute indicator on avatar for compact view */}
          {isMuted && (
            <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5">
              <MicOff className="w-2 h-2 text-red-500" />
            </div>
          )}
        </div>
        <span className="truncate">{participant.name || 'Unknown'}</span>
        
        {/* Extra Mute indicator on the right if space permits */}
        <div className="ml-auto flex items-center gap-1">
          {isMuted && (
            <MicOff className="w-3 h-3 text-red-500" />
          )}
          {!isLocal && volume < 100 && (
            <span className="text-[10px] bg-black/40 px-1 rounded text-zinc-400">
              {volume}%
            </span>
          )}
        </div>
      </button>

      {/* Inline controls for remote users */}
      {isExpanded && !isLocal && (
        <div className="mt-2 ml-7 p-2 bg-secondary/50 border border-white/5 rounded-md animate-in fade-in zoom-in-95 duration-100">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-medium text-zinc-400">User Volume</span>
              <span className="text-[10px] text-zinc-300">{volume}%</span>
            </div>
            <div className="flex items-center gap-2">
              {volume === 0 ? <VolumeX className="w-3 h-3 text-zinc-500" /> : <Volume2 className="w-3 h-3 text-zinc-400" />}
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={handleVolumeChange}
                className="flex-1 h-1 bg-background rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:rounded-full cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
