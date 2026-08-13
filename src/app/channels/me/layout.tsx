import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Users, UserCircle } from "lucide-react";
import Link from "next/link";
import { UserProfilePopover } from "@/components/navigation/UserProfilePopover";

export default async function MeLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch active conversations
  const { data: conversations } = await supabase
    .from('conversations')
    .select(`
      id,
      user_id_1,
      user_id_2
    `);

  // We need to fetch the other user's profile for each conversation
  const friendIds = conversations?.map((conv: any) => 
    conv.user_id_1 === user.id ? conv.user_id_2 : conv.user_id_1
  ) || [];

  let profiles: any[] = [];
  if (friendIds.length > 0) {
    const { data } = await supabase
      .from('user_profiles')
      .select('id, email, raw_user_meta_data')
      .in('id', friendIds);
    profiles = data || [];
  }

  const activeDMs = conversations?.map((conv: any) => {
    const otherUserId = conv.user_id_1 === user.id ? conv.user_id_2 : conv.user_id_1;
    const profile = profiles.find(p => p.id === otherUserId);
    return {
      id: conv.id,
      otherUser: profile
    };
  }) || [];

  return (
    <>
      {/* Home Sidebar (DMs) */}
      <div className="w-60 bg-secondary/50 border-r border-white/5 flex flex-col flex-shrink-0">
        <div className="h-14 flex items-center px-4 font-bold border-b border-white/5 shadow-sm">
          <button className="w-full text-left bg-background/50 hover:bg-background text-sm font-medium px-3 py-1.5 rounded-md transition-colors text-secondary-foreground shadow-sm border border-white/5 truncate">
            Find or start a conversation
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto hidden-scrollbar py-3 px-2 flex flex-col gap-1">
          <Link 
            href="/channels/me"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/10 text-primary font-medium hover:bg-primary/20 transition-colors"
          >
            <Users className="w-5 h-5" />
            Friends
          </Link>

          {activeDMs.length > 0 && (
            <div className="mt-4 mb-1 px-3 text-[11px] font-bold text-secondary-foreground uppercase tracking-wider">
              Direct Messages
            </div>
          )}

          {activeDMs.map((dm) => (
            <Link 
              key={dm.id}
              href={`/channels/me/${dm.id}`}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-secondary-foreground hover:text-white hover:bg-white/5 transition-colors group"
            >
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center relative flex-shrink-0">
                <UserCircle className="w-5 h-5 text-primary" />
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-secondary group-hover:border-[#2b2d31] transition-colors" />
              </div>
              <span className="truncate text-sm font-medium">
                {dm.otherUser?.raw_user_meta_data?.display_name || dm.otherUser?.email?.split('@')[0] || 'Unknown User'}
              </span>
            </Link>
          ))}
        </div>
        
        {/* User Profile Area at bottom of sidebar */}
        <UserProfilePopover 
          user={{
            email: user.email || '',
            display_name: user.user_metadata?.display_name,
            warble_tag: user.user_metadata?.warble_tag
          }} 
        />
      </div>

      {/* Main Content Area */}
      {children}
    </>
  );
}
