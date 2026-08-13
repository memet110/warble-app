import { createClient } from '@/utils/supabase/server'
import { Server, Search } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminServers() {
  const supabase = await createClient()
  
  const { data: servers, error } = await supabase
    .from('servers')
    .select('id, name, created_at, owner_id')
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    console.error('Error fetching servers:', error)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Server Management</h1>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-secondary-foreground" />
          <input 
            type="text" 
            placeholder="Search servers..." 
            className="bg-white/5 border border-white/10 rounded-md py-2 pl-9 pr-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            disabled
          />
        </div>
      </div>
      
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Name</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">ID</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Owner ID</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Created</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {servers?.map((server) => (
              <tr key={server.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground font-medium flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center text-primary font-bold">
                    {server.name.charAt(0).toUpperCase()}
                  </div>
                  {server.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-xs text-secondary-foreground font-mono">
                  {server.id.substring(0, 8)}...
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-xs text-secondary-foreground font-mono">
                  {server.owner_id.substring(0, 8)}...
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-foreground">
                  {new Date(server.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button className="text-secondary-foreground hover:text-white transition-colors">
                    Manage
                  </button>
                </td>
              </tr>
            ))}
            {(!servers || servers.length === 0) && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-secondary-foreground">
                  No servers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
