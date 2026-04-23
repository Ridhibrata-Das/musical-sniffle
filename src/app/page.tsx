'use client';

import { useState, useEffect } from 'react';
import { StatsGrid } from '@/components/stats-grid';
import { SubscriptionQueue } from '@/components/subscription-queue';
import { PerformanceChart } from '@/components/performance-chart';
import { UserList } from '@/components/user-list';
import { getDashboardStats, getPendingRequests, getAllUsers } from '@/lib/firestore';
import { ShieldCheck, LayoutDashboard, Settings, Loader2, LogIn } from 'lucide-react';
import { auth, googleProvider } from '@/lib/firebase';
import { signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth';
import { Toaster, toast } from 'sonner';

const ADMIN_WHITELIST = [
  'ridhibratadas@gmail.com',
  'leaplearnindia@gmail.com'
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setAuthChecking(true);
      if (u && u.email && ADMIN_WHITELIST.includes(u.email.toLowerCase())) {
        setUser(u);
        refreshData();
      } else if (u) {
        // Logged in but not an admin
        toast.error("Access Denied", {
          description: "This email is not on the admin whitelist."
        });
        signOut(auth);
        setUser(null);
      } else {
        setUser(null);
      }
      setAuthChecking(false);
    });
    return () => unsub();
  }, []);

  const refreshData = async () => {
    setLoading(true);
    try {
      const [s, r, u] = await Promise.all([
        getDashboardStats(),
        getPendingRequests(),
        getAllUsers()
      ]);
      setStats(s);
      setRequests(r);
      setUsers(u);
    } catch (e) {
      console.error("Data fetch failed:", e);
      if (e instanceof Error && e.message.includes('permission')) {
        toast.error("Firebase Permission Error", {
          description: "Security rules are blocking access. Verify your Console rules match the ones I provided."
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      console.error(e);
      toast.error("Sign in failed");
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4">
        <Loader2 className="w-12 h-12 text-amber-500 animate-spin mb-4" />
        <p className="text-zinc-500 font-medium">Verifying Credentials...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
        <Toaster richColors position="top-center" />
        <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-10 text-center space-y-8 shadow-2xl">
          <div className="w-20 h-20 bg-amber-500/10 rounded-3xl flex items-center justify-center mx-auto">
            <ShieldCheck className="w-12 h-12 text-amber-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-white tracking-tight italic">Admin Panel</h1>
            <p className="text-zinc-500 font-medium pb-4 border-b border-zinc-800">
              Restricted management area for Sabai.
            </p>
          </div>
          <button 
            onClick={handleSignIn}
            className="w-full h-14 rounded-full bg-white text-black font-black text-lg flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95"
          >
            <LogIn className="w-5 h-5" /> Sign in with Admin Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-amber-500 selection:text-black">
      <Toaster richColors position="bottom-right" />
      
      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-amber-500 text-black flex items-center justify-center rounded-2xl shadow-lg shadow-amber-500/20 rotate-3">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div className="space-y-0.5">
              <h1 className="text-3xl font-black tracking-tight flex items-center gap-3 italic underline decoration-amber-500 decoration-4 underline-offset-4">
                COMMAND CENTER
              </h1>
              <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> Live Monitoring
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <p className="text-sm font-bold text-white">{user.displayName || 'Admin'}</p>
              <button 
                onClick={() => signOut(auth)}
                className="text-xs font-bold text-zinc-500 hover:text-red-500 transition-colors uppercase tracking-widest"
              >
                Sign Out
              </button>
            </div>
            {user.photoURL && (
              <img src={user.photoURL} alt="" className="w-12 h-12 rounded-2xl border-2 border-zinc-800 shadow-xl" />
            )}
          </div>
        </header>

        <nav className="flex items-center gap-2 bg-zinc-900/50 p-2 rounded-2xl border border-zinc-800 w-fit">
          <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-black font-bold shadow-lg shadow-amber-500/10">
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-zinc-400 font-bold hover:bg-zinc-800 transition-all">
            <Settings className="w-4 h-4" /> Config
          </button>
        </nav>

        {loading && !stats ? (
          <div className="h-64 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
          </div>
        ) : (
          <>
            {stats && <StatsGrid stats={stats} />}
            {stats && (
              <div className="grid lg:grid-cols-1 gap-8">
                <PerformanceChart 
                  data={[
                    { name: 'Free Users', value: stats.totalUsers - stats.activePremium, color: '#3b82f6' },
                    { name: 'Premium Users', value: stats.activePremium, color: '#10b981' },
                    { name: 'Pending Requests', value: stats.pendingRequests, color: '#f59e0b' }
                  ]} 
                />
              </div>
            )}
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-3">
                <SubscriptionQueue requests={requests} onRefresh={refreshData} />
              </div>
            </div>

            <div className="pt-8">
              <UserList users={users} />
            </div>
          </>
        )}
        
        <footer className="pt-12 border-t border-zinc-900 flex flex-col md:flex-row items-center justify-between gap-4 text-zinc-600 text-xs font-medium">
          <p>© 2026 Sabai Admin Infrastructure • Secure Environment</p>
          <p className="flex items-center gap-2">
            System Pulse <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
          </p>
        </footer>
      </div>
    </div>
  );
}
