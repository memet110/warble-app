import { MessageSquare } from "lucide-react";
import Link from "next/link";
import { signup } from "@/app/auth/actions";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const error = (await searchParams).error;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Link href="/" className="flex items-center gap-2 mb-8 hover:opacity-80 transition-opacity">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <MessageSquare className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-xl tracking-tight">Warble</span>
      </Link>

      <div className="w-full max-w-md bg-secondary/50 backdrop-blur-sm border border-white/5 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold mb-2">Create an account</h1>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded mb-6">
            {error}
          </div>
        )}

        <form action={signup} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-secondary-foreground uppercase" htmlFor="email">
              Email
            </label>
            <input 
              id="email"
              name="email"
              type="email" 
              required
              className="bg-background border border-white/5 rounded p-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
            />
          </div>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-secondary-foreground uppercase" htmlFor="displayName">
              Display Name
            </label>
            <input 
              id="displayName"
              name="displayName"
              type="text" 
              required
              className="bg-background border border-white/5 rounded p-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
            />
          </div>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-secondary-foreground uppercase" htmlFor="username">
              Username
            </label>
            <input 
              id="username"
              name="username"
              type="text" 
              required
              className="bg-background border border-white/5 rounded p-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-secondary-foreground uppercase" htmlFor="password">
              Password
            </label>
            <input 
              id="password"
              name="password"
              type="password" 
              required
              className="bg-background border border-white/5 rounded p-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <button type="submit" className="bg-primary text-primary-foreground font-semibold py-2.5 rounded hover:bg-primary/90 transition-colors mt-4 flex items-center justify-center">
            Continue
          </button>
          
          <p className="text-xs text-secondary-foreground mt-2">
            By registering, you agree to Warble's Terms of Service and Privacy Policy.
          </p>
        </form>

        <p className="text-sm text-secondary-foreground mt-6 text-center">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
