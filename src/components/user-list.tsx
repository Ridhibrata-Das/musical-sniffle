'use client';

import { UserProfile } from '@/lib/firestore';
import { Users, Mail, Trophy, Zap, ShieldCheck, Crown } from 'lucide-react';

interface UserListProps {
  users: UserProfile[];
}

export function UserList({ users }: UserListProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-[2rem] overflow-hidden shadow-2xl">
      <div className="p-8 border-b border-zinc-800 flex items-center justify-between bg-gradient-to-r from-zinc-900 to-zinc-900/50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center">
            <Users className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h3 className="text-xl font-black italic tracking-tight">USER DIRECTORY</h3>
            <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest">Global Register • {users.length} Users</p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950/30">
              <th className="px-8 py-4 text-xs font-black text-zinc-500 uppercase tracking-widest">Learner</th>
              <th className="px-8 py-4 text-xs font-black text-zinc-500 uppercase tracking-widest text-center">Progression</th>
              <th className="px-8 py-4 text-xs font-black text-zinc-500 uppercase tracking-widest text-center">Status</th>
              <th className="px-8 py-4 text-xs font-black text-zinc-500 uppercase tracking-widest text-right">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
            {users.map((user) => (
              <tr key={user.uid} className="hover:bg-white/[0.02] transition-colors group">
                <td className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="" className="w-10 h-10 rounded-xl border border-zinc-700 shadow-lg object-cover group-hover:scale-105 transition-transform" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center border border-zinc-700">
                        <Users className="w-5 h-5 text-zinc-400" />
                      </div>
                    )}
                    <div className="flex flex-col">
                      <span className="font-bold text-white group-hover:text-amber-500 transition-colors uppercase tracking-tight italic">
                        {user.displayName || 'Learner'}
                      </span>
                      <span className="text-zinc-500 text-xs flex items-center gap-1.5 font-medium">
                        <Mail className="w-3 h-3 opacity-50" /> {user.email || 'no-email'}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col items-center">
                        <span className="text-xs text-zinc-500 font-black uppercase tracking-tighter">Level</span>
                        <span className="text-lg font-black text-present italic">{user.level || 1}</span>
                      </div>
                      <div className="w-px h-6 bg-zinc-800" />
                      <div className="flex flex-col items-center">
                        <span className="text-xs text-zinc-500 font-black uppercase tracking-tighter">XP</span>
                        <span className="text-lg font-black text-future italic">{Math.floor(user.totalXP || 0).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-[10px] font-black text-zinc-400 border border-zinc-700 uppercase tracking-widest">
                        {user.cefrLevel || 'A1'}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <div className="flex justify-center">
                    {user.subscriptionStatus === 'active' ? (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                        <Crown className="w-3.5 h-3.5 fill-current" />
                        <span className="text-[11px] font-black uppercase tracking-widest italic">Premium</span>
                      </div>
                    ) : user.subscriptionStatus === 'pending' ? (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500">
                        <Zap className="w-3.5 h-3.5 animate-pulse" />
                        <span className="text-[11px] font-black uppercase tracking-widest italic">Pending</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-400">
                        <ShieldCheck className="w-3.5 h-3.5 opacity-50" />
                        <span className="text-[11px] font-black uppercase tracking-widest italic">Basic</span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-8 py-6 text-right">
                  <span className="text-xs font-bold text-zinc-500 tabular-nums">
                    {user.createdAt ? new Date(user.createdAt.seconds * 1000).toLocaleDateString(undefined, { year: '2-digit', month: 'short', day: '2-digit' }) : '---'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
