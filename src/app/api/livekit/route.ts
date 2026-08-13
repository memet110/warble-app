import { AccessToken } from 'livekit-server-sdk';
import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const room = searchParams.get('room');
    const serverId = searchParams.get('server');

    if (!room || !serverId) {
      return NextResponse.json({ error: 'Missing room or server' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch user profile for display name
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('raw_user_meta_data, email')
      .eq('id', user.id)
      .single();

    const participantName = profile?.raw_user_meta_data?.display_name || profile?.email?.split('@')[0] || 'Unknown User';

    // Verify server membership via RPC
    const { data: isMember, error } = await supabase.rpc('is_server_member', { check_server_id: serverId });

    if (error || !isMember) {
      return NextResponse.json({ error: 'Unauthorized for this server' }, { status: 403 });
    }

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    const wsUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;

    if (!apiKey || !apiSecret || !wsUrl) {
      return NextResponse.json({ error: 'LiveKit server misconfigured' }, { status: 500 });
    }

    const at = new AccessToken(apiKey, apiSecret, {
      identity: user.id,
      name: participantName,
    });

    at.addGrant({ roomJoin: true, room, canPublish: true, canSubscribe: true });

    const token = await at.toJwt();
    return NextResponse.json({ token });
  } catch (error) {
    console.error('Error generating LiveKit token:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
