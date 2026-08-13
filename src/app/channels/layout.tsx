import { Bell, Hash, Search, UserCircle, Settings, Home, Mic, Headphones, LogOut, Users, Plus, Shield } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { logout } from "@/app/auth/actions";
import { redirect } from "next/navigation";
import { ServerModals } from "@/components/modals/ServerModals";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const displayName = user.user_metadata?.display_name || user.email?.split('@')[0] || "User";
  const username = user.user_metadata?.username || "user";

  // Fetch servers where user is a member
  const { data: serverMembers } = await supabase
    .from('server_members')
    .select('server_id, servers(id, name, icon_url)')
    .eq('user_id', user.id);

  const myServers = serverMembers?.map(sm => sm.servers).filter(Boolean) || [];
  
  // Check if platform admin
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('is_platform_admin')
    .eq('id', user.id)
    .single()
    
  const isPlatformAdmin = profile?.is_platform_admin || false;

  return (
    <div className="h-screen w-full bg-background flex overflow-hidden text-foreground">
      
      {/* 1. Server Bar (En sol) */}
      <div className="w-[72px] bg-secondary border-r border-white/5 flex flex-col items-center py-3 gap-3 flex-shrink-0 overflow-y-auto hidden-scrollbar">
        {/* Direct Messages / Home */}
        <Link href="/channels/me" className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center hover:rounded-xl transition-all duration-300 relative group">
          <Home className="w-6 h-6" />
          <div className="absolute left-16 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
            Home
          </div>
        </Link>
        
        {isPlatformAdmin && (
          <Link href="/admin" className="w-12 h-12 rounded-2xl bg-fuchsia-500/20 text-fuchsia-500 flex items-center justify-center hover:bg-fuchsia-500 hover:text-white hover:rounded-xl transition-all duration-300 relative group">
            <Shield className="w-6 h-6" />
            <div className="absolute left-16 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
              Admin Panel
            </div>
          </Link>
        )}
        
        <div className="w-8 h-[2px] bg-white/10 rounded-full" />
        
        {/* Real Servers */}
        {myServers.map((server: any) => (
          <Link key={server.id} href={`/channels/${server.id}`} className="w-12 h-12 rounded-2xl bg-secondary-foreground/20 flex items-center justify-center hover:rounded-xl hover:bg-primary transition-all duration-300 cursor-pointer text-white font-semibold relative group">
            {server.icon_url ? (
              <img src={server.icon_url} alt={server.name} className="w-full h-full object-cover rounded-2xl group-hover:rounded-xl transition-all" />
            ) : (
              <span>{server.name.charAt(0).toUpperCase()}</span>
            )}
            <div className="absolute left-16 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
              {server.name}
            </div>
          </Link>
        ))}
        
        <ServerModals />
      </div>

      {children}
    </div>
  );
}
