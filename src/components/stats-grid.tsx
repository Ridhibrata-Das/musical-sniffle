'use client';

import { Users, CreditCard, Clock, TrendingUp } from 'lucide-react';

interface StatsGridProps {
  stats: {
    totalUsers: number;
    pendingRequests: number;
    totalRevenue: number;
    activePremium: number;
  };
}

export function StatsGrid({ stats }: StatsGridProps) {
  const cards = [
    {
      title: 'Total Learners',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10'
    },
    {
      title: 'Pending Approvals',
      value: stats.pendingRequests,
      icon: Clock,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10'
    },
    {
      title: 'Active Premium',
      value: stats.activePremium,
      icon: TrendingUp,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10'
    },
    {
      title: 'Total Revenue',
      value: `₹${stats.totalRevenue.toLocaleString()}`,
      icon: CreditCard,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10'
    }
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title} className="bg-zinc-900/50 border-zinc-800 shadow-xl backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              {card.title}
            </CardTitle>
            <div className={`p-2 rounded-xl ${card.bg}`}>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white transition-all hover:scale-105 origin-left">
              {card.value}
            </div>
            <div className="mt-1 text-xs text-zinc-500">
              Lifetime stats
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Minimal Card components since I haven't added shadcn yet
function Card({ children, className }: any) {
  return <div className={`rounded-3xl border ${className}`}>{children}</div>;
}
function CardHeader({ children, className }: any) {
  return <div className={`flex flex-col space-y-1.5 p-6 ${className}`}>{children}</div>;
}
function CardTitle({ children, className }: any) {
  return <h3 className={`font-semibold leading-none tracking-tight ${className}`}>{children}</h3>;
}
function CardContent({ children, className }: any) {
  return <div className={`p-6 pt-0 ${className}`}>{children}</div>;
}
