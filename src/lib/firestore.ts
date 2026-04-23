import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  updateDoc, 
  orderBy, 
  limit, 
  Timestamp,
  serverTimestamp,
  getDoc
} from 'firebase/firestore';
import { db } from './firebase';

export const PRICE_PER_WEEK_INR = 99; // Placeholder, adjust as needed

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  level: number;
  xp: number;
  totalXP: number;
  cefrLevel: string;
  streak: number;
  premiumUntil?: string | null;
  subscriptionStatus?: 'none' | 'pending' | 'active';
  createdAt?: any;
}

export interface SubscriptionRequest {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  status: 'pending' | 'approved' | 'rejected';
  weeksRequested: number;
  transactionId?: string;
  amountPaid?: number;
  createdAt: any;
  processedAt?: any;
}

export async function getDashboardStats() {
  const usersSnap = await getDocs(collection(db, 'users'));
  const totalUsers = usersSnap.size;
  
  const requestsSnap = await getDocs(collection(db, 'subscription_requests'));
  const pendingRequests = requestsSnap.docs.filter(d => d.data().status === 'pending').length;
  const approvedRequests = requestsSnap.docs.filter(d => d.data().status === 'approved');
  
  let totalRevenue = 0;
  approvedRequests.forEach(req => {
    const data = req.data();
    // Sum up the claimed amount, or fall back to PRICE_PER_WEEK calculation
    totalRevenue += (data.amountPaid || (data.weeksRequested || 1) * PRICE_PER_WEEK_INR);
  });

  return {
    totalUsers,
    pendingRequests,
    totalRevenue,
    activePremium: usersSnap.docs.filter(d => {
      const data = d.data();
      if (!data.premiumUntil) return false;
      return new Date(data.premiumUntil) > new Date();
    }).length
  };
}

export async function getPendingRequests(): Promise<SubscriptionRequest[]> {
  const q = query(
    collection(db, 'subscription_requests'),
    where('status', '==', 'pending')
  );
  const snap = await getDocs(q);
  const requests = snap.docs.map(d => ({ id: d.id, ...d.data() } as SubscriptionRequest));
  
  // Sort client-side to avoid needing a composite index
  return requests.sort((a, b) => {
    const timeA = a.createdAt?.toDate?.()?.getTime() || 0;
    const timeB = b.createdAt?.toDate?.()?.getTime() || 0;
    return timeB - timeA;
  });
}

export async function approveRequest(requestId: string, uid: string, weeks: number) {
  const now = new Date();
  const premiumUntil = new Date(now.getTime() + weeks * 7 * 24 * 60 * 60 * 1000);
  
  // Update User
  await updateDoc(doc(db, 'users', uid), {
    premiumUntil: premiumUntil.toISOString(),
    subscriptionStatus: 'active',
    energy: 26,
    maxEnergy: 26,
    lastEnergyUpdate: now.toISOString()
  });
  
  // Update Request
  await updateDoc(doc(db, 'subscription_requests', requestId), {
    status: 'approved',
    weeksRequested: weeks,
    processedAt: serverTimestamp(),
    notified: false // This triggers the confetti in the main app
  });
}

export async function rejectRequest(requestId: string, uid: string) {
  await updateDoc(doc(db, 'subscription_requests', requestId), {
    status: 'rejected',
    processedAt: serverTimestamp()
  });
  
  await updateDoc(doc(db, 'users', uid), {
    subscriptionStatus: 'none'
  });
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const usersSnap = await getDocs(collection(db, 'users'));
  const users = usersSnap.docs.map(d => ({ uid: d.id, ...d.data() } as UserProfile));
  
  // Sort by totalXP desc
  return users.sort((a, b) => (b.totalXP || 0) - (a.totalXP || 0));
}
