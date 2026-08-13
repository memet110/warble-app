import { createClient } from './supabase/server'

export type ServerPermission = 
  | 'manage_server'
  | 'manage_channels'
  | 'manage_roles'
  | 'delete_messages'
  | 'mute_members'
  | 'ban_members'
  | 'kick_members'
  | 'create_invite'
  | 'manage_invites'
  | 'screen_share'
  | 'use_video'
  | 'connect_voice'
  | 'send_messages'
  | 'read_message_history'
  | 'view_private_channels'
  | 'create_events'

export interface ServerRole {
  id: string
  name: string
  color: string | null
  permissions: Record<string, boolean>
  is_system: boolean
}

/**
 * Checks if a user has a specific permission in a server.
 * Note: Server Owners always have all permissions.
 */
export async function hasPermission(
  userId: string, 
  serverId: string, 
  permission: ServerPermission
): Promise<boolean> {
  const supabase = await createClient()

  // 1. Check if user is the server owner (they get full permissions bypass)
  const { data: server } = await supabase
    .from('servers')
    .select('owner_id')
    .eq('id', serverId)
    .single()

  if (server?.owner_id === userId) {
    return true
  }

  // 2. Fetch all roles assigned to this user in this server
  // We join server_member_roles with server_roles
  const { data: memberRoles, error } = await supabase
    .from('server_member_roles')
    .select(`
      server_roles (
        permissions
      )
    `)
    .eq('server_id', serverId)
    .eq('user_id', userId)

  if (error || !memberRoles || memberRoles.length === 0) {
    return false // User has no roles, meaning they probably aren't even a member
  }

  // 3. Check if ANY of the user's roles grant the requested permission
  for (const mapping of memberRoles) {
    const role = mapping.server_roles as any
    if (role && role.permissions && role.permissions[permission] === true) {
      return true
    }
  }

  return false
}

/**
 * Helper to fetch all roles in a server
 */
export async function getServerRoles(serverId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('server_roles')
    .select('*')
    .eq('server_id', serverId)
    .order('created_at', { ascending: true })
    
  return { roles: data as ServerRole[] | null, error }
}
