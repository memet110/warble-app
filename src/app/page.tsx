import { MessageSquare, MonitorPlay, Users, Mic, ChevronRight } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Navigation */}
      <nav className="flex items-center justify-between p-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight">Warble</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-secondary-foreground">
          <Link href="#features" className="hover:text-foreground transition-colors">Features</Link>
          <Link href="#community" className="hover:text-foreground transition-colors">Community</Link>
          <Link href="#pricing" className="hover:text-foreground transition-colors">Premium</Link>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">
            Log in
          </Link>
          <Link href="/register" className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-full hover:bg-primary/90 transition-colors">
            Sign up
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 pt-20 pb-32 max-w-5xl mx-auto w-full">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-accent text-sm font-medium mb-8 border border-white/5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
          </span>
          Warble Beta is live
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-br from-white to-gray-500 bg-clip-text text-transparent">
          Your Community. <br className="hidden md:block" />
          Your Space.
        </h1>
        
        <p className="text-xl md:text-2xl text-secondary-foreground max-w-2xl mx-auto mb-10">
          Create your own space to talk, play, watch and connect. 
          Where every community feels like home.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <Link href="/app" className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-full font-semibold text-lg hover:bg-primary/90 transition-all hover:scale-105 shadow-[0_0_40px_-10px_rgba(139,92,246,0.5)]">
            Open Warble
            <ChevronRight className="w-5 h-5" />
          </Link>
          <button className="w-full sm:w-auto flex items-center justify-center gap-2 bg-secondary text-foreground px-8 py-4 rounded-full font-semibold text-lg hover:bg-secondary/80 transition-colors border border-white/5">
            Explore Communities
          </button>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-24 w-full">
          {[
            { icon: <Users />, label: "Communities" },
            { icon: <Mic />, label: "Voice Chat" },
            { icon: <MessageSquare />, label: "Text Channels" },
            { icon: <MonitorPlay />, label: "Watch Parties" },
          ].map((feature, i) => (
            <div key={i} className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-secondary/50 border border-white/5 backdrop-blur-sm">
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-primary">
                {feature.icon}
              </div>
              <span className="font-medium">{feature.label}</span>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-secondary/30 py-8 text-center text-secondary-foreground text-sm">
        <p>© 2026 Warble. All rights reserved.</p>
      </footer>
    </div>
  );
}
