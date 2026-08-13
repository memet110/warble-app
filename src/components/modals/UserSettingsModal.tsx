'use client'

import { useState } from 'react'
import { useModalStore } from '@/hooks/useModalStore'
import { X, User, MonitorSpeaker, Palette, Shield } from 'lucide-react'

type SettingsTab = 'account' | 'voice' | 'appearance' | 'privacy'

export function UserSettingsModal() {
  const { isOpen, onClose, type } = useModalStore()
  const isModalOpen = isOpen && type === 'userSettings'
  const [activeTab, setActiveTab] = useState<SettingsTab>('account')

  if (!isModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-background text-foreground p-0 overflow-hidden max-w-[800px] w-full h-[80vh] flex flex-row rounded-lg border-none shadow-2xl relative">
        
        {/* Sidebar */}
        <div className="w-[280px] bg-secondary/30 flex flex-col pt-10 pb-6 items-end border-r border-white/5">
          <div className="w-full max-w-[200px] flex flex-col gap-1 pr-4">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 px-2">
              User Settings
            </h3>
            
            <button
              onClick={() => setActiveTab('account')}
              className={`flex items-center gap-2 px-2 py-1.5 rounded text-sm font-medium transition-colors ${
                activeTab === 'account' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-300'
              }`}
            >
              <User className="w-4 h-4" />
              My Account
            </button>
            <button
              onClick={() => setActiveTab('privacy')}
              className={`flex items-center gap-2 px-2 py-1.5 rounded text-sm font-medium transition-colors ${
                activeTab === 'privacy' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-300'
              }`}
            >
              <Shield className="w-4 h-4" />
              Privacy & Safety
            </button>
            
            <div className="h-[1px] bg-white/10 w-full my-2" />
            
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 px-2">
              App Settings
            </h3>
            
            <button
              onClick={() => setActiveTab('voice')}
              className={`flex items-center gap-2 px-2 py-1.5 rounded text-sm font-medium transition-colors ${
                activeTab === 'voice' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-300'
              }`}
            >
              <MonitorSpeaker className="w-4 h-4" />
              Voice & Video
            </button>
            <button
              onClick={() => setActiveTab('appearance')}
              className={`flex items-center gap-2 px-2 py-1.5 rounded text-sm font-medium transition-colors ${
                activeTab === 'appearance' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-300'
              }`}
            >
              <Palette className="w-4 h-4" />
              Appearance
            </button>

          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-background flex flex-col relative">
          <div className="absolute top-6 right-6">
            <button 
              onClick={onClose}
              className="flex items-center justify-center w-8 h-8 rounded-full border border-white/10 hover:bg-white/5 transition-colors"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-10">
            {activeTab === 'account' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-white mb-6">My Account</h2>
                <div className="bg-secondary/50 rounded-xl p-4 border border-white/5">
                  <p className="text-sm text-zinc-400">Account management features are coming soon.</p>
                </div>
              </div>
            )}
            
            {activeTab === 'voice' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-white mb-6">Voice Settings</h2>
                <div className="bg-secondary/50 rounded-xl p-4 border border-white/5 space-y-4">
                  <div>
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 block">Input Device</label>
                    <select className="w-full bg-background border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none">
                      <option>Default (Microphone)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 block">Output Device</label>
                    <select className="w-full bg-background border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none">
                      <option>Default (Speakers)</option>
                    </select>
                  </div>
                  <div className="pt-2">
                    <p className="text-xs text-zinc-500">
                      Note: Advanced hardware gain controls may require browser permissions or external audio routing.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-white mb-6">Appearance</h2>
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Theme</h3>
                  
                  <label className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-white/10 cursor-pointer hover:bg-secondary/70 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full border-2 border-primary flex items-center justify-center">
                        <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                      </div>
                      <span className="text-sm font-medium text-white">Dark</span>
                    </div>
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 border border-white/5 opacity-50 cursor-not-allowed">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full border-2 border-zinc-600 flex items-center justify-center" />
                      <span className="text-sm font-medium text-zinc-400">Light</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded">Coming Soon</span>
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 border border-white/5 opacity-50 cursor-not-allowed">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full border-2 border-zinc-600 flex items-center justify-center" />
                      <span className="text-sm font-medium text-zinc-400">Midnight OLED</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded">Coming Soon</span>
                  </label>

                </div>
              </div>
            )}
            
            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-white mb-6">Privacy & Safety</h2>
                <div className="bg-secondary/50 rounded-xl p-4 border border-white/5">
                  <p className="text-sm text-zinc-400">Privacy settings are coming soon.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
