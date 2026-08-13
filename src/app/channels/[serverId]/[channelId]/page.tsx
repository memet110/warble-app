import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { ChatContainer } from "@/components/chat/ChatContainer";
import { WelcomeView } from "@/components/server/WelcomeView";

export default async function ChannelPage({ params }: { params: Promise<{ serverId: string, channelId: string }> }) {
  const { serverId, channelId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch the channel details, including type
  const { data: channel, error: channelError } = await supabase
    .from('channels')
    .select('name, type')
    .eq('id', channelId)
    .single();

  if (channelError || !channel) {
    redirect(`/channels/${serverId}`);
  }

  // If this is the welcome channel, fetch server data and render WelcomeView
  if (channel.name === 'welcome') {
    const { data: server } = await supabase
      .from('servers')
      .select('id, name, owner_id, invite_code, welcome_message')
      .eq('id', serverId)
      .single();

    if (server) {
      return <WelcomeView server={server} userId={user.id} />;
    }
  }

  // Fetch initial messages for other channels
  const { data: messages } = await supabase
    .from('messages')
    .select(`
      id, content, created_at, user_id,
      user_profiles ( email, raw_user_meta_data )
    `)
    .eq('channel_id', channelId)
    .order('created_at', { ascending: true })
    .limit(50);
    
  const initialMessages = messages || [];

  // Fetch member colors for this server
  const { data: memberRoles } = await supabase
    .from('server_member_roles')
    .select('user_id, server_roles(color)')
    .eq('server_id', serverId);

  const memberColors: Record<string, string> = {};
  if (memberRoles) {
    memberRoles.forEach((mr: any) => {
      const color = mr.server_roles?.color;
      if (color && !memberColors[mr.user_id]) {
        memberColors[mr.user_id] = color;
      }
    });
  }

  // Fetch member levels
  const { data: memberXp } = await supabase
    .from('server_member_xp')
    .select('user_id, level')
    .eq('server_id', serverId);
    
  const memberLevels: Record<string, number> = {};
  if (memberXp) {
    memberXp.forEach((mx: any) => {
      memberLevels[mx.user_id] = mx.level;
    });
  }

  return (
    <ChatContainer 
      serverId={serverId} 
      channelId={channelId} 
      channelName={channel.name} 
      initialMessages={initialMessages} 
      memberColors={memberColors} 
      memberLevels={memberLevels}
    />
  );
}
