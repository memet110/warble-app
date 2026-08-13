import { create } from 'zustand';

interface VoiceState {
  activeVoiceChannelId: string | null;
  activeServerId: string | null;
  token: string | null;
  error: string | null;
  isConnecting: boolean;
  isMuted: boolean;
  isDeafened: boolean;
  connect: (channelId: string, serverId: string) => Promise<void>;
  disconnect: () => void;
  toggleMute: () => void;
  toggleDeafen: () => void;
}

export const useVoiceStore = create<VoiceState>((set, get) => ({
  activeVoiceChannelId: null,
  activeServerId: null,
  token: null,
  error: null,
  isConnecting: false,
  isMuted: false,
  isDeafened: false,

  connect: async (channelId: string, serverId: string) => {
    const currentState = get();
    // If already connected to this channel, do nothing
    if (currentState.activeVoiceChannelId === channelId && currentState.token) return;

    set({ isConnecting: true, error: null, activeVoiceChannelId: channelId, activeServerId: serverId, token: null });

    try {
      const resp = await fetch(`/api/livekit?room=${channelId}&server=${serverId}`);
      const data = await resp.json();
      
      if (data.error) {
        set({ error: data.error, isConnecting: false, activeVoiceChannelId: null, activeServerId: null });
        return;
      }
      
      set({ token: data.token, isConnecting: false });
    } catch (e) {
      console.error(e);
      set({ error: 'Failed to connect to voice channel.', isConnecting: false, activeVoiceChannelId: null, activeServerId: null });
    }
  },

  disconnect: () => {
    const state = get();
    // If we are currently trying to connect to a new room, don't wipe the state!
    if (state.isConnecting) return;
    set({ activeVoiceChannelId: null, activeServerId: null, token: null, error: null, isConnecting: false });
  },

  toggleMute: () => {
    const { isMuted, isDeafened } = get();
    // If deafened, toggling mute off shouldn't be allowed, or if we toggle it, maybe we undeafen?
    // Let's just follow standard logic: if you are deafened, you are strictly muted.
    // But we just track the state directly for now.
    set({ isMuted: !isMuted });
  },

  toggleDeafen: () => {
    const { isDeafened } = get();
    // Deafening usually also mutes you visually/functionally
    set({ 
      isDeafened: !isDeafened,
      // Optional: automatically mute if deafening
      ...( !isDeafened ? { isMuted: true } : {} )
    });
  }
}));
