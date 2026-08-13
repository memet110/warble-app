'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { hasPermission } from '@/utils/permissions'

export async function fetchPlans() {
  const supabase = await createClient()
  
  const { data: plans, error } = await supabase
    .from('subscription_plans')
    .select('*')
    // we use numeric sorting by price to keep them in order Free -> Ultra
    .order('price_monthly', { ascending: true })

  if (error) return { error: error.message }
  return { data: plans }
}

export async function fetchServerPlan(serverId: string) {
  const supabase = await createClient()
  
  const { data: server } = await supabase
    .from('servers')
    .select('subscription_plan_id, subscription_plans(*)')
    .eq('id', serverId)
    .single()

  return { plan: server?.subscription_plans }
}

export async function upgradeServerPlan(serverId: string, planId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  
  // Sadece server'ı yönetebilenler plan yükseltebilir.
  const canManage = await hasPermission(user.id, serverId, 'manage_server')
  if (!canManage) return { error: 'Permission denied: manage_server' }

  // 1. Sunucuyu güncelle
  const { error: updateError } = await supabase
    .from('servers')
    .update({ subscription_plan_id: planId })
    .eq('id', serverId)

  if (updateError) return { error: updateError.message }

  // 2. Geçmiş için abonelik kaydı oluştur (Demo Payment)
  await supabase
    .from('server_subscriptions')
    .insert({
      server_id: serverId,
      plan_id: planId,
      status: 'active' // Dummy active status
    })

  revalidatePath('/channels', 'layout')
  return { success: true }
}
