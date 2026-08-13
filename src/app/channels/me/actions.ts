'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function sendFriendRequest(tag: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  // 1. Find the user by warble_tag in user_profiles
  const { data: targetUser, error: targetError } = await supabase
    .from('user_profiles')
    .select('id')
    .eq('raw_user_meta_data->>warble_tag', tag)
    .single()

  if (targetError || !targetUser) return { error: 'User not found. Make sure the tag is correct (e.g. username#abc)' }
  if (targetUser.id === user.id) return { error: 'You cannot add yourself' }

  // 2. Check if already friends or pending
  const { data: existing } = await supabase
    .from('friends')
    .select('id, status')
    .or(`and(user_id_1.eq.${user.id},user_id_2.eq.${targetUser.id}),and(user_id_1.eq.${targetUser.id},user_id_2.eq.${user.id})`)
    .single()

  if (existing) {
    if (existing.status === 'accepted') return { error: 'You are already friends' }
    return { error: 'A friend request already exists' }
  }

  // 3. Create friend request
  const { error: insertError } = await supabase
    .from('friends')
    .insert({
      user_id_1: user.id,
      user_id_2: targetUser.id,
      status: 'pending'
    })

  if (insertError) return { error: insertError.message }

  revalidatePath('/channels/me', 'layout')
  return { success: true }
}

export async function acceptFriendRequest(friendshipId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('friends')
    .update({ status: 'accepted' })
    .eq('id', friendshipId)
    .eq('user_id_2', user.id) // Only receiver can accept

  if (error) return { error: error.message }
  
  revalidatePath('/channels/me', 'layout')
  return { success: true }
}

export async function removeFriend(friendshipId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('friends')
    .delete()
    .eq('id', friendshipId)

  if (error) return { error: error.message }
  
  revalidatePath('/channels/me', 'layout')
  return { success: true }
}

export async function getOrCreateConversation(friendId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  // 1. Check if conversation already exists
  const { data: existing } = await supabase
    .from('conversations')
    .select('id')
    .or(`and(user_id_1.eq.${user.id},user_id_2.eq.${friendId}),and(user_id_1.eq.${friendId},user_id_2.eq.${user.id})`)
    .single()

  if (existing) {
    return { data: existing.id }
  }

  // 2. Create new conversation
  const { data: newConv, error } = await supabase
    .from('conversations')
    .insert({
      user_id_1: user.id,
      user_id_2: friendId
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/channels/me', 'layout')
  return { data: newConv.id }
}
