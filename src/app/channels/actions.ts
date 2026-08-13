'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { hasPermission } from '@/utils/permissions'

// Generate a random 6-character invite code
function generateInviteCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export async function createServer(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const name = formData.get('name') as string
  if (!name) return { error: 'Server name is required' }

  const inviteCode = generateInviteCode()

  // 1. Create the server
  const { data: server, error: serverError } = await supabase
    .from('servers')
    .insert({
      name,
      owner_id: user.id,
      invite_code: inviteCode,
    })
    .select()
    .single()

  if (serverError) {
    console.error('Error creating server:', serverError)
    return { error: `Could not create server: ${serverError.message}` }
  }

  // 2. Add owner to server_members (keeping legacy role for now just in case)
  const { error: memberError } = await supabase
    .from('server_members')
    .insert({
      server_id: server.id,
      user_id: user.id,
      role: 'owner',
    })

  if (memberError) {
    console.error('Error adding owner to members:', memberError)
  }

  // 3. Create default roles
  const { data: roles } = await supabase
    .from('server_roles')
    .insert([
      { server_id: server.id, name: 'Owner', color: '#EAB308', permissions: { "manage_server": true, "manage_channels": true, "manage_roles": true, "delete_messages": true, "mute_members": true, "ban_members": true, "kick_members": true, "create_invite": true, "manage_invites": true, "screen_share": true, "use_video": true, "connect_voice": true, "send_messages": true, "read_message_history": true, "view_private_channels": true, "create_events": true }, is_system: true },
      { server_id: server.id, name: 'Admin', color: '#EF4444', permissions: { "manage_server": false, "manage_channels": true, "manage_roles": true, "delete_messages": true, "mute_members": true, "ban_members": true, "kick_members": true, "create_invite": true, "manage_invites": true, "screen_share": true, "use_video": true, "connect_voice": true, "send_messages": true, "read_message_history": true, "view_private_channels": true, "create_events": true }, is_system: true },
      { server_id: server.id, name: 'Moderator', color: '#3B82F6', permissions: { "manage_server": false, "manage_channels": false, "manage_roles": false, "delete_messages": true, "mute_members": true, "ban_members": false, "kick_members": true, "create_invite": true, "manage_invites": false, "screen_share": true, "use_video": true, "connect_voice": true, "send_messages": true, "read_message_history": true, "view_private_channels": true, "create_events": true }, is_system: true },
      { server_id: server.id, name: 'Member', color: '#22C55E', permissions: { "manage_server": false, "manage_channels": false, "manage_roles": false, "delete_messages": false, "mute_members": false, "ban_members": false, "kick_members": false, "create_invite": true, "manage_invites": false, "screen_share": true, "use_video": true, "connect_voice": true, "send_messages": true, "read_message_history": true, "view_private_channels": false, "create_events": false }, is_system: true },
      { server_id: server.id, name: 'Guest', color: '#9CA3AF', permissions: { "manage_server": false, "manage_channels": false, "manage_roles": false, "delete_messages": false, "mute_members": false, "ban_members": false, "kick_members": false, "create_invite": false, "manage_invites": false, "screen_share": false, "use_video": false, "connect_voice": true, "send_messages": true, "read_message_history": true, "view_private_channels": false, "create_events": false }, is_system: true },
    ])
    .select()

  const ownerRole = roles?.find(r => r.name === 'Owner')
  if (ownerRole) {
    await supabase.from('server_member_roles').insert({
      server_id: server.id,
      user_id: user.id,
      role_id: ownerRole.id
    })
  }

  // 4. Create default channels
  const defaultChannels = [
    { server_id: server.id, name: 'welcome', type: 'text', category: 'Information' },
    { server_id: server.id, name: 'general-chat', type: 'text', category: 'Text Channels' },
    { server_id: server.id, name: 'General Voice', type: 'voice', category: 'Voice Channels' },
  ]

  const { error: channelsError } = await supabase
    .from('channels')
    .insert(defaultChannels)

  if (channelsError) {
    console.error('Error creating default channels:', channelsError)
  }

  revalidatePath('/channels')
  redirect(`/channels/${server.id}`)
}

export async function joinServer(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  let inviteCode = formData.get('inviteCode') as string
  if (!inviteCode) return { error: 'Invite code is required' }

  // Extract code if it's a full URL
  if (inviteCode.includes('/invite/')) {
    inviteCode = inviteCode.split('/invite/')[1]
  }
  
  inviteCode = inviteCode.trim().toUpperCase()

  // Find the server with this invite code using RPC to bypass RLS
  const { data: serverId, error: serverError } = await supabase
    .rpc('get_server_by_invite', { invite: inviteCode })

  if (serverError || !serverId) {
    return { error: 'Invalid invite code or server not found' }
  }

  const server = { id: serverId }

  // Check if user is already a member
  const { data: existingMember } = await supabase
    .from('server_members')
    .select('id')
    .eq('server_id', server.id)
    .eq('user_id', user.id)
    .single()

  if (existingMember) {
    // Already a member, just redirect
    redirect(`/channels/${server.id}`)
  }

  // Join the server
  const { error: joinError } = await supabase
    .from('server_members')
    .insert({
      server_id: server.id,
      user_id: user.id,
      role: 'member',
    })

  if (joinError) {
    console.error('Error joining server:', joinError)
    return { error: 'Could not join server' }
  }

  // Assign Guest role
  const { data: guestRole } = await supabase
    .from('server_roles')
    .select('id')
    .eq('server_id', server.id)
    .eq('name', 'Guest')
    .single()

  if (guestRole) {
    await supabase.from('server_member_roles').insert({
      server_id: server.id,
      user_id: user.id,
      role_id: guestRole.id
    })
  }

  revalidatePath('/channels')
  redirect(`/channels/${server.id}`)
}

export async function sendMessage(channelId: string, content: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  if (!content.trim()) return { error: 'Message cannot be empty' }

  // Fetch the server ID for this channel
  const { data: channel } = await supabase.from('channels').select('server_id').eq('id', channelId).single()
  
  if (channel) {
    const canSend = await hasPermission(user.id, channel.server_id, 'send_messages')
    if (!canSend) return { error: 'Permission denied: send_messages' }
  }

  const { data, error } = await supabase
    .from('messages')
    .insert({
      channel_id: channelId,
      user_id: user.id,
      content: content.trim()
    })
    .select()
    .single()

  if (error) {
    console.error('Error sending message:', error)
    return { error: `Could not send message: ${error.message}` }
  }

  return { data }
}

export async function createChannel(serverId: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  
  const canManage = await hasPermission(user.id, serverId, 'manage_channels')
  if (!canManage) return { error: 'Permission denied: manage_channels' }

  const name = formData.get('name') as string
  const type = formData.get('type') as string

  if (!name || !type) return { error: 'Name and type are required' }

  // Check channel limits based on plan
  const { data: server } = await supabase.from('servers').select('subscription_plan_id, subscription_plans(limits)').eq('id', serverId).single()
  const maxChannels = server?.subscription_plans?.limits?.max_channels || 10

  const { count } = await supabase.from('channels').select('*', { count: 'exact', head: true }).eq('server_id', serverId)
  if (count !== null && count >= maxChannels) {
    return { error: `Channel limit reached for your current plan (${maxChannels}). Please upgrade your server to add more channels.` }
  }

  const category = type === 'text' ? 'Text Channels' : 'Voice Channels'

  const { data, error } = await supabase
    .from('channels')
    .insert({
      server_id: serverId,
      name: name.toLowerCase().replace(/\s+/g, '-'),
      type,
      category
    })
    .select()
    .single()

  if (error) return { error: error.message }
  
  revalidatePath('/channels', 'layout')
  return { data }
}

export async function updateChannel(channelId: string, serverId: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  
  const canManage = await hasPermission(user.id, serverId, 'manage_channels')
  if (!canManage) return { error: 'Permission denied: manage_channels' }

  const name = formData.get('name') as string
  if (!name) return { error: 'Name is required' }

  const { data, error } = await supabase
    .from('channels')
    .update({ name: name.toLowerCase().replace(/\s+/g, '-') })
    .eq('id', channelId)
    .select()
    .single()

  if (error) return { error: error.message }
  
  revalidatePath('/channels', 'layout')
  return { data }
}

export async function deleteChannel(channelId: string, serverId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  
  const canManage = await hasPermission(user.id, serverId, 'manage_channels')
  if (!canManage) return { error: 'Permission denied: manage_channels' }

  const { error } = await supabase
    .from('channels')
    .delete()
    .eq('id', channelId)

  if (error) return { error: error.message }
  
  revalidatePath('/channels', 'layout')
  return { success: true }
}

export async function updateServer(serverId: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  
  const canManage = await hasPermission(user.id, serverId, 'manage_server')
  if (!canManage) return { error: 'Permission denied: manage_server' }

  const name = formData.get('name') as string
  if (!name) return { error: 'Name is required' }

  const { data, error } = await supabase
    .from('servers')
    .update({ name })
    .eq('id', serverId)
    .select()
    .single()

  if (error) return { error: error.message }
  
  revalidatePath('/channels', 'layout')
  return { data }
}

export async function deleteServer(serverId: string) {
  const supabase = await createClient()
  // Only the strict owner can delete the server. Permissions don't grant this.
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('servers')
    .delete()
    .eq('id', serverId)
    .eq('owner_id', user.id) // Security check

  if (error) return { error: error.message }
  
  revalidatePath('/channels')
  return { success: true }
}

export async function leaveServer(serverId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase
    .from('server_members')
    .delete()
    .eq('server_id', serverId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }
  
  revalidatePath('/channels', 'layout')
  return { success: true }
}

export async function generateNewInviteLink(serverId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  
  const canManage = await hasPermission(user.id, serverId, 'manage_invites')
  if (!canManage) return { error: 'Permission denied: manage_invites' }

  const newInviteCode = generateInviteCode()

  const { data, error } = await supabase
    .from('servers')
    .update({ invite_code: newInviteCode })
    .eq('id', serverId)
    .select('invite_code')
    .single()

  if (error) return { error: error.message }
  
  revalidatePath('/channels', 'layout')
  return { data }
}

export async function updateWelcomeMessage(serverId: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  
  const canManage = await hasPermission(user.id, serverId, 'manage_server')
  if (!canManage) return { error: 'Permission denied: manage_server' }

  const welcomeMessage = formData.get('welcome_message') as string

  const { data, error } = await supabase
    .from('servers')
    .update({ welcome_message: welcomeMessage })
    .eq('id', serverId)
    .select('welcome_message')
    .single()

  if (error) return { error: error.message }
  
  revalidatePath('/channels', 'layout')
  return { data }
}

export async function addReaction(messageId: string, emoji: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'Unauthorized' }

  // Check if exists
  const { data: existing } = await supabase
    .from('message_reactions')
    .select('id')
    .eq('message_id', messageId)
    .eq('user_id', user.id)
    .eq('emoji', emoji)
    .single()

  if (existing) {
    // Remove it (toggle)
    const { error } = await supabase
      .from('message_reactions')
      .delete()
      .eq('id', existing.id)
    return { success: true, removed: true, error: error?.message }
  } else {
    // Add it
    const { error } = await supabase
      .from('message_reactions')
      .insert({
        message_id: messageId,
        user_id: user.id,
        emoji
      })
    return { success: true, added: true, error: error?.message }
  }
}
