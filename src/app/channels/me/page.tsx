import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { FriendsView } from "@/components/me/FriendsView";

export default async function FriendsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch friendships
  const { data: friendships } = await supabase
    .from('friends')
    .select('*')
    .or(`user_id_1.eq.${user.id},user_id_2.eq.${user.id}`);

  // Fetch all related user profiles
  const friendIds = friendships?.map(f => f.user_id_1 === user.id ? f.user_id_2 : f.user_id_1) || [];
  
  let profiles: any[] = [];
  if (friendIds.length > 0) {
    const { data } = await supabase
      .from('user_profiles')
      .select('id, email, raw_user_meta_data')
      .in('id', friendIds);
    profiles = data || [];
  }

  // Map other user to friendship object
  const formattedFriends = friendships?.map(f => {
    const otherUserId = f.user_id_1 === user.id ? f.user_id_2 : f.user_id_1;
    const profile = profiles.find(p => p.id === otherUserId);
    return {
      ...f,
      otherUser: profile
    };
  }) || [];

  return (
    <FriendsView friends={formattedFriends} currentUserId={user.id} />
  );
}
