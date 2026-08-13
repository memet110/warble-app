'use server'

import { createClient } from '@/utils/supabase/server'

const XP_PER_MESSAGE = 5
const COOLDOWN_MS = 60000 // 1 dakika cooldown

function calculateLevel(xp: number) {
  let level = 1
  let required = 100
  while (xp >= required) {
    level++
    required += 100 * level
  }
  return level
}

export async function addXpForMessage(serverId: string, userId: string) {
  const supabase = await createClient()

  // Kullanıcının mevcut XP durumunu getir
  const { data: currentXpData } = await supabase
    .from('server_member_xp')
    .select('id, xp, last_message_at')
    .eq('server_id', serverId)
    .eq('user_id', userId)
    .single()

  const now = new Date()

  if (currentXpData) {
    // Cooldown kontrolü
    const lastMsgTime = new Date(currentXpData.last_message_at).getTime()
    if (now.getTime() - lastMsgTime < COOLDOWN_MS) {
      return { success: true, message: 'Cooldown active, no XP added' }
    }

    const newXp = currentXpData.xp + XP_PER_MESSAGE
    const newLevel = calculateLevel(newXp)

    await supabase
      .from('server_member_xp')
      .update({
        xp: newXp,
        level: newLevel,
        last_message_at: now.toISOString()
      })
      .eq('id', currentXpData.id)

    return { success: true, leveledUp: newLevel > calculateLevel(currentXpData.xp) }
  } else {
    // İlk mesaj
    await supabase
      .from('server_member_xp')
      .insert({
        server_id: serverId,
        user_id: userId,
        xp: XP_PER_MESSAGE,
        level: 1,
        last_message_at: now.toISOString()
      })
    
    return { success: true }
  }
}

export async function fetchLeaderboard(serverId: string) {
  const supabase = await createClient()

  const { data: xpData, error } = await supabase
    .from('server_member_xp')
    .select('xp, level, user_id')
    .eq('server_id', serverId)
    .order('xp', { ascending: false })
    .limit(50)

  if (error || !xpData) return { error: error?.message || 'Error fetching leaderboard' }

  const userIds = xpData.map(x => x.user_id)
  const { data: profiles } = await supabase
    .from('user_profiles')
    .select('id, raw_user_meta_data')
    .in('id', userIds)

  const leaderboard = xpData.map(x => {
    const prof = profiles?.find(p => p.id === x.user_id)
    return {
      ...x,
      user_profiles: prof
    }
  })

  return { data: leaderboard }
}
