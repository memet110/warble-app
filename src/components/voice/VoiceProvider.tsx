'use client'

import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
import '@livekit/components-styles';
import { useVoiceStore } from '@/hooks/useVoiceStore';
import React from 'react';

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  const { token, isMuted, isDeafened } = useVoiceStore();
  const url = process.env.NEXT_PUBLIC_LIVEKIT_URL;

  return (
    <LiveKitRoom
      token={token || ""}
      serverUrl={url}
      connect={!!token}
      audio={!isMuted}
      video={false}
      data-lk-theme="default"
      className="flex w-full h-full"
      style={{ display: 'flex', width: '100%', height: '100%' }}
    >
      {children}
      {token && !isDeafened && <RoomAudioRenderer />}
    </LiveKitRoom>
  );
}
