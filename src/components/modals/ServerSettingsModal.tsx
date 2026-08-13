'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useModalStore } from '@/hooks/useModalStore'
import { updateServer, deleteServer } from '@/app/channels/actions'
import { fetchServerSettingsData, createServerRole, updateServerRole, deleteServerRole, assignMemberRole, removeMemberRole } from '@/app/channels/settings-actions'
import { X, Trash2, Shield, Users, Settings as SettingsIcon, Plus, ArrowLeft, Sparkles } from 'lucide-react'

type Tab = 'overview' | 'roles' | 'members' | 'invites' | 'moderation' | 'security' | 'analytics' | 'premium'

const PERMISSION_LABELS: Record<string, string> = {
  manage_server: 'Manage Server',
  manage_channels: 'Manage Channels',
  manage_roles: 'Manage Roles',
  delete_messages: 'Delete Messages',
  mute_members: 'Mute Members',
  ban_members: 'Ban Members',
  kick_members: 'Kick Members',
  create_invite: 'Create Invite',
  manage_invites: 'Manage Invites',
  screen_share: 'Screen Share',
  use_video: 'Use Video',
  connect_voice: 'Connect to Voice',
  send_messages: 'Send Messages',
  read_message_history: 'Read Message History',
  view_private_channels: 'View Private Channels',
  create_events: 'Create Events'
}

export function ServerSettingsModal() {
  const { isOpen, type, data, onClose, onOpen } = useModalStore()
  const router = useRouter()
  
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [roles, setRoles] = useState<any[]>([])
  const [members, setMembers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [editingRole, setEditingRole] = useState<any | null>(null)
  
  // Overview states
  const [isPending, setIsPending] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const isModalOpen = isOpen && type === 'serverSettings'
  
  useEffect(() => {
    if (isModalOpen && data.serverId) {
      loadSettingsData()
    } else {
      setActiveTab('overview')
      setEditingRole(null)
    }
  }, [isModalOpen])

  const loadSettingsData = async () => {
    setIsLoading(true)
    const { roles, members } = await fetchServerSettingsData(data.serverId!)
    if (roles) setRoles(roles)
    if (members) setMembers(members)
    setIsLoading(false)
  }

  if (!isModalOpen) return null

  // OVERVIEW LOGIC
  const handleUpdate = async (formData: FormData) => {
    if (!data.serverId) return
    setIsPending(true)
    setError(null)
    const result = await updateServer(data.serverId, formData)
    if (result?.error) setError(result.error)
    else { onClose(); router.refresh() }
    setIsPending(false)
  }

  const handleDelete = async () => {
    if (!data.serverId) return
    if (!window.confirm('Are you sure you want to delete this server? This action cannot be undone.')) return
    setIsDeleting(true)
    setError(null)
    const result = await deleteServer(data.serverId)
    if (result?.error) setError(result.error)
    else { onClose(); router.push('/channels') }
    setIsDeleting(false)
  }

  // ROLE LOGIC
  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!data.serverId || !editingRole) return
    
    setIsPending(true)
    let res
    if (editingRole.id === 'new') {
      res = await createServerRole(data.serverId, editingRole.name, editingRole.color, editingRole.permissions)
    } else {
      res = await updateServerRole(editingRole.id, data.serverId, editingRole.name, editingRole.color, editingRole.permissions)
    }
    
    setIsPending(false)
    if (res?.error) {
      alert(res.error)
    } else {
      setEditingRole(null)
      loadSettingsData()
      router.refresh()
    }
  }

  const handleRolePermToggle = (key: string) => {
    if (!editingRole) return
    setEditingRole({
      ...editingRole,
      permissions: {
        ...editingRole.permissions,
        [key]: !editingRole.permissions[key]
      }
    })
  }
  
  const handleDeleteRole = async (roleId: string) => {
    if (!data.serverId || !window.confirm('Delete this role?')) return
    await deleteServerRole(roleId, data.serverId)
    setEditingRole(null)
    loadSettingsData()
  }

  // MEMBER LOGIC
  const handleToggleMemberRole = async (userId: string, roleId: string, hasRole: boolean) => {
    if (!data.serverId) return
    if (hasRole) {
      await removeMemberRole(data.serverId, userId, roleId)
    } else {
      await assignMemberRole(data.serverId, userId, roleId)
    }
    loadSettingsData()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-background border border-white/10 rounded-2xl w-full max-w-4xl h-[80vh] flex overflow-hidden relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 z-10 text-secondary-foreground hover:text-white transition-colors bg-secondary p-1.5 rounded-full">
          <X className="w-5 h-5" />
        </button>

        {/* Sidebar */}
        <div className="w-64 bg-secondary/30 border-r border-white/5 p-4 flex flex-col gap-2">
          <div className="px-3 py-2 font-bold text-white mb-2 truncate">{data.serverName}</div>
          <button 
            onClick={() => { setActiveTab('overview'); setEditingRole(null) }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'overview' ? 'bg-primary/20 text-white' : 'text-secondary-foreground hover:bg-white/5 hover:text-white'}`}
          >
            <SettingsIcon className="w-4 h-4" /> Overview
          </button>
          <button 
            onClick={() => { setActiveTab('roles'); setEditingRole(null) }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'roles' ? 'bg-primary/20 text-white' : 'text-secondary-foreground hover:bg-white/5 hover:text-white'}`}
          >
            <Shield className="w-4 h-4" /> Roles
          </button>
          <button 
            onClick={() => { setActiveTab('members'); setEditingRole(null) }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'members' ? 'bg-primary/20 text-white' : 'text-secondary-foreground hover:bg-white/5 hover:text-white'}`}
          >
            <Users className="w-4 h-4" /> Members
          </button>
          <button 
            onClick={() => { setActiveTab('invites'); setEditingRole(null) }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'invites' ? 'bg-primary/20 text-white' : 'text-secondary-foreground hover:bg-white/5 hover:text-white'}`}
          >
            <Users className="w-4 h-4" /> Invites
          </button>
          
          <div className="h-px bg-white/10 my-2 mx-2" />
          
          <div className="px-3 py-1 text-xs font-bold text-secondary-foreground uppercase tracking-wider">Advanced</div>
          
          <button 
            onClick={() => { setActiveTab('moderation'); setEditingRole(null) }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'moderation' ? 'bg-primary/20 text-white' : 'text-secondary-foreground hover:bg-white/5 hover:text-white'}`}
          >
            <Shield className="w-4 h-4" /> Moderation
          </button>
          <button 
            onClick={() => { setActiveTab('security'); setEditingRole(null) }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'security' ? 'bg-primary/20 text-white' : 'text-secondary-foreground hover:bg-white/5 hover:text-white'}`}
          >
            <Shield className="w-4 h-4" /> Security
          </button>
          <button 
            onClick={() => { setActiveTab('analytics'); setEditingRole(null) }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'analytics' ? 'bg-primary/20 text-white' : 'text-secondary-foreground hover:bg-white/5 hover:text-white'}`}
          >
            <Shield className="w-4 h-4" /> Analytics
          </button>
          <button 
            onClick={() => { setActiveTab('premium'); setEditingRole(null) }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'premium' ? 'bg-primary/20 text-white' : 'text-secondary-foreground hover:bg-white/5 hover:text-white'}`}
          >
            <Sparkles className="w-4 h-4" /> Premium
          </button>
          
          <div className="h-px bg-white/10 my-2 mx-2" />
          
          <button 
            onClick={() => { onClose(); onOpen('serverBoost', { serverId: data.serverId, serverName: data.serverName }); }}
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-fuchsia-400 hover:bg-fuchsia-500/20 hover:text-fuchsia-300"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Server Boost
            </div>
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          {isLoading && <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-20">Loading...</div>}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="max-w-xl animate-in fade-in">
              <h2 className="text-2xl font-bold mb-6">Server Overview</h2>
              <form action={handleUpdate} className="flex flex-col gap-5">
                {error && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</div>}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-secondary-foreground uppercase tracking-wider" htmlFor="name">Server Name</label>
                  <input 
                    id="name" name="name" type="text" defaultValue={data.serverName} required 
                    className="w-full bg-secondary/50 border border-white/5 rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:border-primary transition-colors" 
                  />
                </div>
                <div className="flex items-center gap-3 mt-4">
                  <button type="submit" disabled={isPending} className="bg-primary text-primary-foreground font-semibold px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50">
                    {isPending ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
              <div className="mt-12 pt-6 border-t border-red-500/20">
                <h3 className="text-red-400 font-bold mb-2">Danger Zone</h3>
                <button 
                  onClick={handleDelete} disabled={isDeleting}
                  className="text-sm font-medium px-4 py-2 bg-red-500/10 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded-lg transition-colors border border-red-500/20"
                >
                  {isDeleting ? 'Deleting...' : 'Delete Server'}
                </button>
              </div>
            </div>
          )}

          {/* ROLES TAB */}
          {activeTab === 'roles' && !editingRole && (
            <div className="max-w-2xl animate-in fade-in">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Roles</h2>
                <button 
                  onClick={() => setEditingRole({ id: 'new', name: 'New Role', color: '#99AAB5', permissions: {} })}
                  className="bg-primary text-primary-foreground text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Create Role
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {roles.map(role => (
                  <div key={role.id} onClick={() => setEditingRole(role)} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-white/5 hover:bg-secondary/60 cursor-pointer transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: role.color || '#99AAB5' }} />
                      <span className="font-medium text-white">{role.name}</span>
                    </div>
                    {role.is_system && <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-secondary-foreground">System</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EDIT ROLE VIEW */}
          {activeTab === 'roles' && editingRole && (
            <div className="max-w-2xl animate-in slide-in-from-right-4">
              <button onClick={() => setEditingRole(null)} className="flex items-center gap-2 text-sm text-secondary-foreground hover:text-white mb-6">
                <ArrowLeft className="w-4 h-4" /> Back to Roles
              </button>
              <h2 className="text-2xl font-bold mb-6">Edit Role - {editingRole.name}</h2>
              <form onSubmit={handleSaveRole} className="flex flex-col gap-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Role Name</label>
                    <input 
                      type="text" value={editingRole.name} onChange={e => setEditingRole({...editingRole, name: e.target.value})}
                      disabled={editingRole.is_system}
                      className="w-full bg-secondary/50 border border-white/5 rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:border-primary transition-colors disabled:opacity-50" 
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Role Color</label>
                    <div className="flex gap-2">
                      <input 
                        type="color" value={editingRole.color || '#99AAB5'} onChange={e => setEditingRole({...editingRole, color: e.target.value})}
                        className="w-10 h-10 rounded cursor-pointer bg-secondary/50 border border-white/5" 
                      />
                      <input 
                        type="text" value={editingRole.color || '#99AAB5'} onChange={e => setEditingRole({...editingRole, color: e.target.value})}
                        className="flex-1 bg-secondary/50 border border-white/5 rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:border-primary transition-colors uppercase" 
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-6">
                  <h3 className="text-lg font-bold mb-4">Permissions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.entries(PERMISSION_LABELS).map(([key, label]) => {
                      const isEnabled = !!editingRole.permissions?.[key]
                      return (
                        <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 border border-white/5">
                          <span className="text-sm font-medium">{label}</span>
                          <button 
                            type="button"
                            onClick={() => handleRolePermToggle(key)}
                            className={`w-10 h-5 rounded-full relative transition-colors ${isEnabled ? 'bg-primary' : 'bg-secondary'}`}
                          >
                            <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${isEnabled ? 'translate-x-5' : ''}`} />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
                  {editingRole.id !== 'new' && !editingRole.is_system ? (
                    <button type="button" onClick={() => handleDeleteRole(editingRole.id)} className="text-sm text-red-400 hover:text-red-300">Delete Role</button>
                  ) : <div></div>}
                  <button type="submit" disabled={isPending} className="bg-primary text-primary-foreground font-semibold px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors">
                    {isPending ? 'Saving...' : 'Save Role'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* MEMBERS TAB */}
          {activeTab === 'members' && (
            <div className="max-w-3xl animate-in fade-in">
              <h2 className="text-2xl font-bold mb-6">Members</h2>
              <div className="flex flex-col gap-2">
                {members.map(member => {
                  const memberRoleIds = member.server_member_roles.map((mr: any) => mr.role_id)
                  const meta = member.user_profiles?.raw_user_meta_data || {}
                  const displayName = meta.display_name || member.user_profiles?.email?.split('@')[0] || 'Unknown User'
                  const tag = meta.warble_tag
                  
                  return (
                    <div key={member.user_id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 rounded-lg bg-secondary/30 border border-white/5 gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-white flex items-center gap-1.5">
                            {displayName} {tag && <span className="text-xs text-secondary-foreground font-normal">#{tag}</span>}
                          </div>
                          <div className="text-xs text-secondary-foreground">Joined {new Date(member.joined_at).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {roles.map(role => {
                          const hasRole = memberRoleIds.includes(role.id)
                          return (
                            <button
                              key={role.id}
                              onClick={() => handleToggleMemberRole(member.user_id, role.id, hasRole)}
                              className={`text-xs px-2 py-1 rounded border transition-colors flex items-center gap-1 ${
                                hasRole 
                                  ? 'bg-primary/10 border-primary/30 text-white' 
                                  : 'bg-secondary border-white/5 text-secondary-foreground hover:bg-white/5'
                              }`}
                              style={hasRole ? { borderColor: role.color || undefined } : undefined}
                            >
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: role.color || '#99AAB5' }} />
                              {role.name}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {activeTab === 'invites' && (
            <div className="flex flex-col h-full">
              <h2 className="text-xl font-bold text-foreground mb-4">Invites</h2>
              <div className="bg-white/5 border border-white/10 p-6 rounded-xl flex flex-col items-center justify-center text-center">
                <Users className="w-12 h-12 text-secondary-foreground mb-4" />
                <h3 className="text-lg font-bold text-foreground">Manage Invites</h3>
                <p className="text-secondary-foreground mt-2 max-w-sm">
                  View and revoke active invite links for your server. This feature is coming soon.
                </p>
                <button className="mt-6 px-4 py-2 bg-primary/20 text-primary-foreground font-semibold rounded-md opacity-50 cursor-not-allowed">
                  Coming Soon
                </button>
              </div>
            </div>
          )}

          {activeTab === 'moderation' && (
            <div className="flex flex-col h-full">
              <h2 className="text-xl font-bold text-foreground mb-4">Auto Moderation</h2>
              <div className="bg-white/5 border border-white/10 p-6 rounded-xl flex flex-col items-center justify-center text-center">
                <Shield className="w-12 h-12 text-secondary-foreground mb-4" />
                <h3 className="text-lg font-bold text-foreground">Keep your server safe</h3>
                <p className="text-secondary-foreground mt-2 max-w-sm">
                  Set up automated rules to block bad words, prevent spam, and protect your community.
                </p>
                <button className="mt-6 px-4 py-2 bg-primary/20 text-primary-foreground font-semibold rounded-md opacity-50 cursor-not-allowed">
                  Coming Soon
                </button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="flex flex-col h-full">
              <h2 className="text-xl font-bold text-foreground mb-4">Security Settings</h2>
              <div className="bg-white/5 border border-white/10 p-6 rounded-xl flex flex-col items-center justify-center text-center">
                <Shield className="w-12 h-12 text-secondary-foreground mb-4" />
                <h3 className="text-lg font-bold text-foreground">Verification Levels</h3>
                <p className="text-secondary-foreground mt-2 max-w-sm">
                  Require members to have a verified email or phone number before they can participate.
                </p>
                <button className="mt-6 px-4 py-2 bg-primary/20 text-primary-foreground font-semibold rounded-md opacity-50 cursor-not-allowed">
                  Coming Soon
                </button>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="flex flex-col h-full">
              <h2 className="text-xl font-bold text-foreground mb-4">Server Analytics</h2>
              <div className="bg-white/5 border border-white/10 p-6 rounded-xl flex flex-col items-center justify-center text-center">
                <SettingsIcon className="w-12 h-12 text-secondary-foreground mb-4" />
                <h3 className="text-lg font-bold text-foreground">Understand your community</h3>
                <p className="text-secondary-foreground mt-2 max-w-sm">
                  Track member growth, engagement, and retention with powerful charts and insights.
                </p>
                <button className="mt-6 px-4 py-2 bg-primary/20 text-primary-foreground font-semibold rounded-md opacity-50 cursor-not-allowed">
                  Coming Soon
                </button>
              </div>
            </div>
          )}

          {activeTab === 'premium' && (
            <div className="flex flex-col h-full">
              <h2 className="text-xl font-bold text-foreground mb-4">Server Premium</h2>
              <div className="bg-gradient-to-br from-fuchsia-500/20 to-purple-500/10 border border-fuchsia-500/30 p-6 rounded-xl flex flex-col items-center justify-center text-center">
                <Sparkles className="w-12 h-12 text-fuchsia-400 mb-4" />
                <h3 className="text-lg font-bold text-foreground">Upgrade your server</h3>
                <p className="text-secondary-foreground mt-2 max-w-sm">
                  Unlock more channels, roles, and exclusive perks by upgrading to a higher plan.
                </p>
                <button 
                  onClick={() => { onClose(); onOpen('serverBoost', { serverId: data.serverId, serverName: data.serverName }); }}
                  className="mt-6 px-6 py-2 bg-fuchsia-500 text-white font-semibold rounded-md hover:bg-fuchsia-600 transition-colors shadow-lg shadow-fuchsia-500/25"
                >
                  Manage Boost
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
