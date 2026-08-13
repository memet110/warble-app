import { createClient } from '@/utils/supabase/server'
import { Ban, CheckCircle2, Search } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminUsers() {
  const supabase = await createClient()
  
  // Fetch users (in a real app, you'd add pagination and search)
  const { data: profiles, error } = await supabase
    .from('user_profiles')
    .select('id, email, is_platform_admin, is_banned, created_at')
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    console.error('Error fetching users:', error)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">User Management</h1>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-secondary-foreground" />
          <input 
            type="text" 
            placeholder="Search users..." 
            className="bg-white/5 border border-white/10 rounded-md py-2 pl-9 pr-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            disabled
          />
        </div>
      </div>
      
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">ID</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Joined</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {profiles?.map((profile) => (
              <tr key={profile.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                  {profile.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-xs text-secondary-foreground font-mono">
                  {profile.id.substring(0, 8)}...
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-foreground">
                  {new Date(profile.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {profile.is_platform_admin ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-fuchsia-500/20 text-fuchsia-400 text-xs font-semibold">
                      Admin
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/10 text-secondary-foreground text-xs font-semibold">
                      User
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {profile.is_banned ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-semibold">
                      <Ban className="w-3 h-3" /> Banned
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> Active
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {/* Action buttons would go here (call server actions) */}
                  <button className="text-secondary-foreground hover:text-white transition-colors">
                    Edit
                  </button>
                </td>
              </tr>
            ))}
            {(!profiles || profiles.length === 0) && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-secondary-foreground">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
