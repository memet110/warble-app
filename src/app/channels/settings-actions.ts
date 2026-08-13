'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { hasPermission } from '@/utils/permissions'

export async function createServerRole(serverId: string, name: string, color: string | null, permissions: Record<string, boolean>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  
  const canManage = await hasPermission(user.id, serverId, 'manage_roles')
  if (!canManage) return { error: 'Permission denied: manage_roles' }

  // Check role limits based on plan
  const { data: server } = await supabase.from('servers').select('subscription_plan_id, subscription_plans(limits)').eq('id', serverId).single()
  const maxRoles = server?.subscription_plans?.limits?.max_roles || 5

  const { count } = await supabase.from('server_roles').select('*', { count: 'exact', head: true }).eq('server_id', serverId)
  if (count !== null && count >= maxRoles) {
    return { error: `Role limit reached for your current plan (${maxRoles}). Please upgrade your server to add more roles.` }
  }

  const { data, error } = await supabase
    .from('server_roles')
    .insert({
      server_id: serverId,
      name,
      color,
      permissions,
      is_system: false
    })
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function updateServerRole(roleId: string, serverId: string, name: string, color: string | null, permissions: Record<string, boolean>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  
  const canManage = await hasPermission(user.id, serverId, 'manage_roles')
  if (!canManage) return { error: 'Permission denied: manage_roles' }

  // Prevent editing system roles' names or deleting them (unless we want to allow editing permissions)
  const { data: existingRole } = await supabase.from('server_roles').select('is_system, name').eq('id', roleId).single()
  
  // We can let them edit permissions and colors of system roles, but maybe not the name
  let updateData: any = { color, permissions }
  if (existingRole && !existingRole.is_system) {
    updateData.name = name
  }

  const { data, error } = await supabase
    .from('server_roles')
    .update(updateData)
    .eq('id', roleId)
    .select()
    .single()

  if (error) return { error: error.message }
  
  // Revalidate to update UI
  revalidatePath('/channels', 'layout')
  return { data }
}

export async function deleteServerRole(roleId: string, serverId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  
  const canManage = await hasPermission(user.id, serverId, 'manage_roles')
  if (!canManage) return { error: 'Permission denied: manage_roles' }

  const { data: existingRole } = await supabase.from('server_roles').select('is_system').eq('id', roleId).single()
  if (existingRole?.is_system) {
    return { error: 'Cannot delete system roles' }
  }

  const { error } = await supabase
    .from('server_roles')
    .delete()
    .eq('id', roleId)

  if (error) return { error: error.message }
  revalidatePath('/channels', 'layout')
  return { success: true }
}

export async function assignMemberRole(serverId: string, targetUserId: string, roleId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  
  const canManage = await hasPermission(user.id, serverId, 'manage_roles')
  if (!canManage) return { error: 'Permission denied: manage_roles' }

  // Prevent anyone from manually assigning the "Owner" role
  const { data: role } = await supabase.from('server_roles').select('name').eq('id', roleId).single()
  
  if (role?.name === 'Owner') {
    return { error: 'The Owner role cannot be assigned to other members' }
  }

  const { error } = await supabase
    .from('server_member_roles')
    .insert({
      server_id: serverId,
      user_id: targetUserId,
      role_id: roleId
    })

  if (error) return { error: error.message }
  revalidatePath('/channels', 'layout')
  return { success: true }
}

export async function removeMemberRole(serverId: string, targetUserId: string, roleId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  
  const canManage = await hasPermission(user.id, serverId, 'manage_roles')
  if (!canManage) return { error: 'Permission denied: manage_roles' }

  // Prevent anyone from removing the "Owner" role
  const { data: role } = await supabase.from('server_roles').select('name').eq('id', roleId).single()
  
  if (role?.name === 'Owner') {
    return { error: 'The Owner role cannot be removed' }
  }

  const { error } = await supabase
    .from('server_member_roles')
    .delete()
    .eq('server_id', serverId)
    .eq('user_id', targetUserId)
    .eq('role_id', roleId)

  if (error) return { error: error.message }
  revalidatePath('/channels', 'layout')
  return { success: true }
}

export async function fetchServerSettingsData(serverId: string) {
  const supabase = await createClient()
  
  const { data: roles } = await supabase
    .from('server_roles')
    .select('*')
    .eq('server_id', serverId)
    .order('created_at', { ascending: true })

  const { data: membersData } = await supabase
    .from('server_members')
    .select('user_id, joined_at')
    .eq('server_id', serverId)

  if (!membersData) return { roles, members: [] }

  const userIds = membersData.map((m: any) => m.user_id)

  const { data: profilesData } = await supabase
    .from('user_profiles')
    .select('id, email, raw_user_meta_data')
    .in('id', userIds)

  const { data: memberRolesData } = await supabase
    .from('server_member_roles')
    .select('user_id, role_id')
    .eq('server_id', serverId)

  const members = membersData.map((member: any) => {
    const profile = profilesData?.find((p: any) => p.id === member.user_id)
    const userRoles = memberRolesData?.filter((mr: any) => mr.user_id === member.user_id) || []
    
    return {
      user_id: member.user_id,
      joined_at: member.joined_at,
      user_profiles: profile,
      server_member_roles: userRoles
    }
  })

  return { roles, members }
}
