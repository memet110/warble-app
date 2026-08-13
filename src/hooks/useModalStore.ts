import { create } from 'zustand'

export type ModalType = 'createServer' | 'invite' | 'createChannel' | 'editChannel' | 'editServer' | 'serverSettings' | 'leaveServer' | 'serverBoost' | 'leaderboard' | 'userSettings' | null

interface ModalData {
  serverId?: string;
  channelId?: string;
  channelType?: 'text' | 'voice';
  channelName?: string;
  serverName?: string;
}

interface ModalStore {
  type: ModalType;
  data: ModalData;
  isOpen: boolean;
  onOpen: (type: ModalType, data?: ModalData) => void;
  onClose: () => void;
}

export const useModalStore = create<ModalStore>((set) => ({
  type: null,
  data: {},
  isOpen: false,
  onOpen: (type, data = {}) => set({ isOpen: true, type, data }),
  onClose: () => set({ type: null, isOpen: false, data: {} })
}));
