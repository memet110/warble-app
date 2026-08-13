import { createClient } from '@/utils/supabase/server'
import { AlertTriangle, Filter } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminReports() {
  const supabase = await createClient()
  
  const { data: reports, error } = await supabase
    .from('abuse_reports')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    console.error('Error fetching reports:', error)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Abuse Reports</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-md text-sm font-medium hover:bg-white/10 transition-colors">
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>
      
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Report ID</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Reason</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider">Date</th>
              <th className="px-6 py-4 text-xs font-semibold text-secondary-foreground uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {reports?.map((report) => (
              <tr key={report.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-xs text-secondary-foreground font-mono">
                  {report.id.substring(0, 8)}...
                </td>
                <td className="px-6 py-4 text-sm text-foreground max-w-md truncate">
                  {report.reason}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold
                    ${report.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : ''}
                    ${report.status === 'investigating' ? 'bg-blue-500/20 text-blue-400' : ''}
                    ${report.status === 'resolved' ? 'bg-green-500/20 text-green-400' : ''}
                    ${report.status === 'dismissed' ? 'bg-white/10 text-secondary-foreground' : ''}
                  `}>
                    {report.status.toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-foreground">
                  {new Date(report.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button className="text-secondary-foreground hover:text-white transition-colors">
                    Review
                  </button>
                </td>
              </tr>
            ))}
            {(!reports || reports.length === 0) && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-secondary-foreground flex flex-col items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-secondary-foreground/50 mb-2" />
                  <p>No reports found.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
