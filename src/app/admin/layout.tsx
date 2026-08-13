import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Shield, Users, Server, AlertTriangle, Activity, ArrowLeft } from 'lucide-react'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check if user is platform admin
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('is_platform_admin')
    .eq('id', user.id)
    .single()

  if (!profile?.is_platform_admin) {
    redirect('/channels')
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Admin Sidebar */}
      <div className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
        <div className="h-14 flex items-center px-4 border-b border-sidebar-border gap-2">
          <Shield className="w-5 h-5 text-fuchsia-500" />
          <span className="font-bold text-foreground">Platform Admin</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-1 px-2">
          <Link href="/admin" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 text-secondary-foreground hover:text-white transition-colors">
            <Activity className="w-4 h-4" />
            <span className="font-medium text-sm">Dashboard</span>
          </Link>
          <Link href="/admin/users" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 text-secondary-foreground hover:text-white transition-colors">
            <Users className="w-4 h-4" />
            <span className="font-medium text-sm">Users</span>
          </Link>
          <Link href="/admin/servers" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 text-secondary-foreground hover:text-white transition-colors">
            <Server className="w-4 h-4" />
            <span className="font-medium text-sm">Servers</span>
          </Link>
          <Link href="/admin/reports" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 text-secondary-foreground hover:text-white transition-colors">
            <AlertTriangle className="w-4 h-4" />
            <span className="font-medium text-sm">Abuse Reports</span>
          </Link>
        </div>
        
        <div className="p-4 border-t border-sidebar-border">
          <Link href="/channels" className="flex items-center gap-2 text-sm text-secondary-foreground hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to App
          </Link>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-background overflow-y-auto">
        {children}
      </div>
    </div>
  )
}
