'use client';

import { useState } from 'react';
import { Check, X, Mail, Calendar, Loader2, Hash, IndianRupee } from 'lucide-react';
import { approveRequest, rejectRequest, type SubscriptionRequest, PRICE_PER_WEEK_INR } from '@/lib/firestore';
import { toast } from 'sonner';

interface SubscriptionQueueProps {
  requests: SubscriptionRequest[];
  onRefresh: () => void;
}

export function SubscriptionQueue({ requests, onRefresh }: SubscriptionQueueProps) {
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [weeksMap, setWeeksMap] = useState<Record<string, number>>({});

  const handleApprove = async (request: SubscriptionRequest) => {
    const weeks = weeksMap[request.id] || 1;
    setProcessingId(request.id);
    try {
      await approveRequest(request.id, request.uid, weeks);
      toast.success(`Approved ${request.displayName} for ${weeks} week(s)`);
      onRefresh();
    } catch (e) {
      console.error(e);
      toast.error('Failed to approve request');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (request: SubscriptionRequest) => {
    if (!confirm(`Reject subscription for ${request.displayName}?`)) return;
    setProcessingId(request.id);
    try {
      await rejectRequest(request.id, request.uid);
      toast.success(`Rejected ${request.displayName}`);
      onRefresh();
    } catch (e) {
      console.error(e);
      toast.error('Failed to reject request');
    } finally {
      setProcessingId(null);
    }
  };

  if (requests.length === 0) {
    return (
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-12 text-center">
        <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-zinc-600" />
        </div>
        <h3 className="text-xl font-bold text-white">Queue is Clear!</h3>
        <p className="text-zinc-500 mt-2">No pending subscription requests at the moment.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-black text-white flex items-center gap-3">
        Pending Approval <span className="bg-amber-500 text-black text-xs px-2 py-1 rounded-full">{requests.length}</span>
      </h2>
      
      <div className="grid gap-4">
        {requests.map((request) => (
          <div 
            key={request.id} 
            className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl flex flex-col xl:flex-row items-center justify-between gap-6 transition-all hover:border-zinc-700 shadow-lg"
          >
            <div className="flex items-center gap-4 flex-1 w-full">
              <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center shrink-0">
                <span className="text-xl font-bold text-zinc-400">
                  {request.displayName[0].toUpperCase()}
                </span>
              </div>
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-white text-lg">{request.displayName}</h4>
                  <span className="text-[10px] bg-zinc-800 text-zinc-500 px-2 py-0.5 rounded-full uppercase font-black tracking-widest">{request.id.slice(0, 8)}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-500">
                  <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {request.email}</span>
                  <span className="w-1 h-1 bg-zinc-800 rounded-full" />
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> 
                    {new Date(request.createdAt?.toDate?.() || request.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Transaction Data */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto">
               <div className="bg-zinc-800/30 border border-zinc-800 p-3 rounded-2xl flex flex-col gap-1 min-w-[180px]">
                  <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest flex items-center gap-1.5">
                    <Hash className="w-3 h-3" /> Transaction ID
                  </p>
                  <p className="font-mono text-xs text-amber-500 font-bold break-all">{request.transactionId || 'NOT_PROVIDED'}</p>
               </div>
               
               <div className="bg-zinc-800/30 border border-zinc-800 p-3 rounded-2xl flex flex-col gap-1 min-w-[120px]">
                  <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest flex items-center gap-1.5">
                    <IndianRupee className="w-3 h-3" /> Amount Claimed
                  </p>
                  <p className="text-xl font-black text-emerald-500 italic">₹{request.amountPaid?.toLocaleString() || '0'}</p>
               </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
              <div className="flex items-center gap-2 bg-zinc-800/50 p-2 rounded-2xl border border-zinc-800">
                <label className="text-xs font-bold text-zinc-500 uppercase px-2">Duration:</label>
                <select 
                  className="bg-zinc-900 border-zinc-700 text-sm p-1 rounded-lg outline-none focus:ring-1 ring-amber-500"
                  value={weeksMap[request.id] || 1}
                  onChange={(e) => setWeeksMap({...weeksMap, [request.id]: parseInt(e.target.value)})}
                >
                  <option value={1}>1 Week (₹{PRICE_PER_WEEK_INR})</option>
                  <option value={4}>4 Weeks (₹{PRICE_PER_WEEK_INR * 4})</option>
                  <option value={12}>12 Weeks (₹{PRICE_PER_WEEK_INR * 12})</option>
                  <option value={52}>1 Year (₹{PRICE_PER_WEEK_INR * 52})</option>
                </select>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button 
                  onClick={() => handleReject(request)}
                  disabled={processingId === request.id}
                  className="p-3 rounded-2xl bg-zinc-800 text-zinc-400 hover:bg-red-500/10 hover:text-red-500 transition-all border border-zinc-700"
                  title="Reject"
                >
                  <X className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => handleApprove(request)}
                  disabled={processingId === request.id}
                  className="flex items-center gap-2 px-6 h-12 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-emerald-950 font-black transition-all shadow-lg shadow-emerald-500/20 active:scale-95 disabled:opacity-50"
                >
                  {processingId === request.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                  Approve
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
