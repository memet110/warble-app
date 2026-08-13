import { createClient } from "@/utils/supabase/server";

export default async function ServerPage({ params }: { params: Promise<{ serverId: string }> }) {
  const { serverId } = await params;
  const supabase = await createClient();
  
  const { data: server } = await supabase
    .from('servers')
    .select('name, invite_code')
    .eq('id', serverId)
    .single();

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-background/50">
      <div className="w-24 h-24 bg-primary/20 rounded-3xl flex items-center justify-center mb-6 border border-primary/30 shadow-[0_0_40px_rgba(var(--primary),0.2)]">
        <span className="text-4xl font-bold text-primary">{server?.name?.charAt(0).toUpperCase()}</span>
      </div>
      <h1 className="text-3xl font-bold mb-2">Welcome to {server?.name}!</h1>
      <p className="text-secondary-foreground mb-8 max-w-md">
        This is the beginning of your new community. Start by inviting your friends or exploring the channels on the left.
      </p>
      
      <div className="bg-secondary p-6 rounded-2xl border border-white/5 w-full max-w-md">
        <h3 className="font-semibold text-sm uppercase tracking-wider text-secondary-foreground mb-3">Invite Friends</h3>
        <div className="flex items-center gap-2">
          <code className="flex-1 bg-background px-4 py-3 rounded-xl border border-white/10 text-primary font-mono text-lg tracking-widest text-center select-all">
            {server?.invite_code}
          </code>
        </div>
        <p className="text-xs text-secondary-foreground mt-3 text-center">Share this code with others so they can join.</p>
      </div>
    </div>
  );
}
