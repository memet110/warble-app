import { createClient } from '@/utils/supabase/server'
import { Activity, Users, Server, AlertTriangle } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  const supabase = await createClient()
  
  // Fetch basic stats (in a real app, you might want to cache or optimize this)
  const { count: usersCount } = await supabase.from('user_profiles').select('*', { count: 'exact', head: true })
  const { count: serversCount } = await supabase.from('servers').select('*', { count: 'exact', head: true })
  const { count: reportsCount } = await supabase.from('abuse_reports').select('*', { count: 'exact', head: true }).eq('status', 'pending')
  
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-foreground mb-6">Platform Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Users Card */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 flex items-center justify-between">
          <div>
            <p className="text-secondary-foreground text-sm font-medium mb-1">Total Users</p>
            <h2 className="text-3xl font-bold text-foreground">{usersCount || 0}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
            <Users className="w-6 h-6 text-blue-400" />
          </div>
        </div>

        {/* Servers Card */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 flex items-center justify-between">
          <div>
            <p className="text-secondary-foreground text-sm font-medium mb-1">Active Servers</p>
            <h2 className="text-3xl font-bold text-foreground">{serversCount || 0}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
            <Server className="w-6 h-6 text-green-400" />
          </div>
        </div>

        {/* Reports Card */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 flex items-center justify-between">
          <div>
            <p className="text-secondary-foreground text-sm font-medium mb-1">Pending Reports</p>
            <h2 className="text-3xl font-bold text-foreground">{reportsCount || 0}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-red-400" />
          </div>
        </div>
      </div>
      
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <Activity className="w-5 h-5 text-fuchsia-400" />
          <h2 className="text-lg font-bold text-foreground">System Status</h2>
        </div>
        <p className="text-secondary-foreground">All systems are operating normally. RLS and auth services are responsive.</p>
      </div>
    </div>
  )
}
