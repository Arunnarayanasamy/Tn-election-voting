export type VoterState = 'not_registered' | 'registered' | 'first_voted' | 'vote_deleted' | 'second_voted';

interface StoredVoterData {
  id: string;
  name: string;
  constituency: string;
  state: VoterState;
  firstVotePartyId: number | null;
  secondVotePartyId: number | null;
}

const STORAGE_KEY = 'tn_election_voter_2026';

export function getStoredVoterData(): StoredVoterData | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function setStoredVoterData(data: StoredVoterData) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function clearStoredVoterData() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

export async function getClientIP(): Promise<string> {
  try {
    const res = await fetch('/api/get-ip');
    const data = await res.json();
    return data.ip || 'unknown';
  } catch {
    return 'unknown';
  }
}
