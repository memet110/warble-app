import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { DMChatContainer } from "@/components/chat/DMChatContainer";
import { UserCircle, Video, Phone, UserPlus } from "lucide-react";

export default async function ConversationPage({ params }: { params: { conversationId: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // 1. Verify user is part of conversation
  const { data: conversation } = await supabase
    .from('conversations')
    .select('*')
    .eq('id', params.conversationId)
    .single();

  if (!conversation || (conversation.user_id_1 !== user.id && conversation.user_id_2 !== user.id)) {
    redirect('/channels/me');
  }

  // 2. Get other user's profile
  const otherUserId = conversation.user_id_1 === user.id ? conversation.user_id_2 : conversation.user_id_1;
  const { data: otherProfile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', otherUserId)
    .single();

  const otherUserName = otherProfile?.raw_user_meta_data?.display_name || otherProfile?.email?.split('@')[0] || 'Unknown User';

  // 3. Fetch initial messages
  const { data: initialMessages } = await supabase
    .from('direct_messages')
    .select(`
      *,
      user_profiles:user_id (
        email,
        raw_user_meta_data
      )
    `)
    .eq('conversation_id', params.conversationId)
    .order('created_at', { ascending: true })
    .limit(50);

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-background relative">
      {/* Top Header */}
      <div className="h-14 border-b border-white/5 flex items-center justify-between px-4 shadow-sm z-10 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3">
          <UserCircle className="w-6 h-6 text-secondary-foreground" />
          <span className="font-bold text-white">{otherUserName}</span>
          <div className="w-2 h-2 rounded-full bg-green-500 ml-1" title="Online"></div>
        </div>
        
        <div className="flex items-center gap-4 text-secondary-foreground">
          <button className="hover:text-white transition-colors" title="Start Voice Call">
            <Phone className="w-5 h-5" />
          </button>
          <button className="hover:text-white transition-colors" title="Start Video Call">
            <Video className="w-5 h-5" />
          </button>
          <button className="hover:text-white transition-colors ml-2" title="Add Friends to DM">
            <UserPlus className="w-5 h-5" />
          </button>
        </div>
      </div>

      <DMChatContainer 
        conversationId={params.conversationId}
        otherUserName={otherUserName}
        initialMessages={initialMessages || []}
      />
    </div>
  );
}
