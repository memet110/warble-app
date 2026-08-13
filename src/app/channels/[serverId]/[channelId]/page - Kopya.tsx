import { createClient } from "@/utils/supabase/server";
import { ChatContainer } from "@/components/chat/ChatContainer";
import { redirect } from "next/navigation";

export default async function ChannelPage({ 
  params 
}: { 
  params: Promise<{ serverId: string, channelId: string }> 
}) {
  const { serverId, channelId } = await params;
  const supabase = await createClient();

  // Validate channel
  const { data: channel, error: channelError } = await supabase
    .from('channels')
    .select('*')
    .eq('id', channelId)
    .single();

  if (channelError || !channel) {
    redirect(`/channels/${serverId}`);
  }

  // Fetch initial messages with user profiles
  const { data: initialMessages } = await supabase
    .from('messages')
    .select('*, user_profiles(*)')
    .eq('channel_id', channelId)
    .order('created_at', { ascending: true })
    .limit(50);

  return (
    <ChatContainer 
      channelId={channel.id} 
      channelName={channel.name}
      initialMessages={initialMessages || []}
    />
  );
}
