import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Hash, Plus, UserCircle, Settings, LogOut, Search, Bell, Users } from "lucide-react";
import { logout } from "@/app/auth/actions";
import { VoiceProvider } from "@/components/voice/VoiceProvider";
import { VoiceChannelItem } from "@/components/voice/VoiceChannelItem";
import { ServerHeader } from "@/components/server/ServerHeader";
import { TextChannelItem } from "@/components/server/TextChannelItem";
import { CreateChannelButton } from "@/components/server/CreateChannelButton";
import { UserProfilePopover } from "@/components/navigation/UserProfilePopover";

export default async function ServerLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ serverId: string }>;
}) {
  const { serverId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const displayName = user.user_metadata?.display_name || user.email?.split('@')[0] || "User";
  const username = user.user_metadata?.username || "user";

  // Fetch the server
  const { data: server, error: serverError } = await supabase
    .from('servers')
    .select('*')
    .eq('id', serverId)
    .single();

  if (serverError || !server) {
    redirect('/channels');
  }

  // Fetch channels for this server
  const { data: channels } = await supabase
    .from('channels')
    .select('*')
    .eq('server_id', serverId)
    .order('created_at', { ascending: true });

  const informationChannels = channels?.filter(c => c.category === 'Information') || [];
  const textChannels = channels?.filter(c => c.category === 'Text Channels') || [];
  const voiceChannels = channels?.filter(c => c.category === 'Voice Channels') || [];

  const isOwner = server.owner_id === user.id;

  // Calculate permissions
  const { data: memberRoles } = await supabase
    .from('server_member_roles')
    .select('server_roles ( permissions )')
    .eq('server_id', serverId)
    .eq('user_id', user.id);

  let userPermissions: Record<string, boolean> = {};
  if (memberRoles) {
    memberRoles.forEach((mr: any) => {
      const perms = mr.server_roles?.permissions || {};
      for (const [key, val] of Object.entries(perms)) {
        if (val) userPermissions[key] = true;
      }
    });
  }

  const canManageChannels = isOwner || !!userPermissions.manage_channels;
  const canManageServer = isOwner || !!userPermissions.manage_server;

  return (
    <VoiceProvider>
      {/* 2. Channel Sidebar */}
      <div className="w-60 bg-secondary/50 border-r border-white/5 flex flex-col flex-shrink-0">
        
        {/* Server Header Dropdown */}
        <ServerHeader server={server} userId={user.id} canManageServer={canManageServer} />
        
        {/* Channels List */}
        <div className="flex-1 overflow-y-auto py-3 px-2 flex flex-col gap-1 hidden-scrollbar">
          
          {informationChannels.length > 0 && (
            <>
              <div className="text-xs font-semibold text-secondary-foreground px-2 pt-2 pb-1 uppercase tracking-wider flex items-center justify-between group">
                Information
                {canManageChannels && <CreateChannelButton serverId={server.id} serverName={server.name} />}
              </div>
              {informationChannels.map(channel => (
                <TextChannelItem key={channel.id} channel={channel} serverId={server.id} isOwner={canManageChannels} />
              ))}
            </>
          )}

          {textChannels.length > 0 && (
            <>
              <div className="text-xs font-semibold text-secondary-foreground px-2 pt-4 pb-1 uppercase tracking-wider flex items-center justify-between group">
                Text Channels
                {canManageChannels && <CreateChannelButton serverId={server.id} serverName={server.name} />}
              </div>
              {textChannels.map(channel => (
                <TextChannelItem key={channel.id} channel={channel} serverId={server.id} isOwner={canManageChannels} />
              ))}
            </>
          )}

          {voiceChannels.length > 0 && (
            <>
              <div className="text-xs font-semibold text-secondary-foreground px-2 pt-4 pb-1 uppercase tracking-wider flex items-center justify-between group">
                Voice Channels
                {canManageChannels && <CreateChannelButton serverId={server.id} serverName={server.name} />}
              </div>
              {voiceChannels.map(channel => (
                <VoiceChannelItem key={channel.id} channel={channel} serverId={server.id} isOwner={canManageChannels} />
              ))}
            </>
          )}
        </div>

        {/* User Controls */}
        <div className="mt-auto flex-shrink-0">
          <UserProfilePopover 
            user={{
              email: user.email || '',
              display_name: user.user_metadata?.display_name,
              warble_tag: user.user_metadata?.warble_tag
            }} 
          />
        </div>
      </div>

      {/* 3. Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-background relative">
        {/* Top Bar for Server (Placeholder if no channel selected) */}
        <div className="h-14 border-b border-white/5 flex items-center justify-between px-4 shadow-sm z-10 bg-background/95 backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="text-secondary-foreground">Welcome to {server.name}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <input type="text" placeholder="Search..." className="bg-secondary text-sm rounded px-3 py-1.5 w-48 focus:outline-none focus:ring-1 focus:ring-primary transition-all border border-transparent focus:border-white/10 placeholder:text-secondary-foreground" />
              <Search className="w-4 h-4 absolute right-2.5 top-1.5 text-secondary-foreground" />
            </div>
            <Bell className="w-5 h-5 text-secondary-foreground hover:text-foreground cursor-pointer transition-colors" />
            <Users className="w-5 h-5 text-secondary-foreground hover:text-foreground cursor-pointer transition-colors" />
          </div>
        </div>

        {/* Dynamic Page Content (Channel Content) */}
        {children}
      </div>
    </VoiceProvider>
  );
}
