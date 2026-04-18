import { supabase } from './supabase';

// ============ VOTER OPERATIONS ============

export async function getVoterByIP(ip: string) {
  const { data, error } = await supabase
    .from('voters')
    .select('*')
    .eq('ip_address', ip)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function registerAndVote(voterData: {
  name: string;
  dob: string;
  gender: string;
  constituency: string;
  ip_address: string;
  first_vote: number;
}) {
  // Insert voter with first vote
  const { data, error } = await supabase
    .from('voters')
    .insert({
      name: voterData.name,
      dob: voterData.dob,
      gender: voterData.gender,
      constituency: voterData.constituency,
      ip_address: voterData.ip_address,
      first_vote: voterData.first_vote,
      first_vote_deleted: false,
      voted_at: new Date().toISOString(),
    })
    .select()
    .single();
  if (error) throw error;

  // Increment party vote count
  await incrementPartyVote(voterData.first_vote);
  // Increment constituency vote
  await incrementConstituencyVote(voterData.constituency, voterData.first_vote);

  return data;
}

export async function deleteVote(voterId: string, partyId: number, constituency: string) {
  const { error } = await supabase
    .from('voters')
    .update({ first_vote_deleted: true })
    .eq('id', voterId);
  if (error) throw error;

  // Decrement party vote count
  await decrementPartyVote(partyId);
  await decrementConstituencyVote(constituency, partyId);
}

export async function castSecondVote(voterId: string, partyId: number, constituency: string) {
  const { data, error } = await supabase
    .from('voters')
    .update({
      second_vote: partyId,
      voted_at: new Date().toISOString(),
    })
    .eq('id', voterId)
    .select()
    .single();
  if (error) throw error;

  // Increment new party vote count
  await incrementPartyVote(partyId);
  await incrementConstituencyVote(constituency, partyId);

  return data;
}

// ============ PARTY VOTE OPERATIONS ============

async function incrementPartyVote(partyId: number) {
  const { data: party } = await supabase
    .from('parties')
    .select('total_votes')
    .eq('id', partyId)
    .single();

  await supabase
    .from('parties')
    .update({ total_votes: (party?.total_votes || 0) + 1 })
    .eq('id', partyId);
}

async function decrementPartyVote(partyId: number) {
  const { data: party } = await supabase
    .from('parties')
    .select('total_votes')
    .eq('id', partyId)
    .single();

  await supabase
    .from('parties')
    .update({ total_votes: Math.max(0, (party?.total_votes || 0) - 1) })
    .eq('id', partyId);
}

async function incrementConstituencyVote(constituency: string, partyId: number) {
  // Try to get existing record
  const { data: existing } = await supabase
    .from('constituency_votes')
    .select('*')
    .eq('constituency_name', constituency)
    .eq('party_id', partyId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from('constituency_votes')
      .update({ vote_count: existing.vote_count + 1 })
      .eq('id', existing.id);
  } else {
    await supabase
      .from('constituency_votes')
      .insert({
        constituency_name: constituency,
        party_id: partyId,
        vote_count: 1,
      });
  }
}

async function decrementConstituencyVote(constituency: string, partyId: number) {
  const { data: existing } = await supabase
    .from('constituency_votes')
    .select('*')
    .eq('constituency_name', constituency)
    .eq('party_id', partyId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from('constituency_votes')
      .update({ vote_count: Math.max(0, existing.vote_count - 1) })
      .eq('id', existing.id);
  }
}

// ============ RESULTS QUERIES ============

export async function getPartyResults() {
  const { data, error } = await supabase
    .from('parties')
    .select('*')
    .order('total_votes', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getConstituencyResults() {
  const { data, error } = await supabase
    .from('constituency_votes')
    .select('*')
    .order('constituency_name', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function getParticipants(page: number = 1, pageSize: number = 20) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from('voters')
    .select('id, name, dob, gender, voted_at, constituency', { count: 'exact' })
    .order('voted_at', { ascending: false })
    .range(from, to);

  if (error) throw error;
  return { data: data || [], count: count || 0 };
}

export async function getAllParticipantsForExport() {
  const { data, error } = await supabase
    .from('voters')
    .select('name, dob, gender, constituency, voted_at')
    .order('voted_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getAnalytics() {
  const { data: voters, error } = await supabase
    .from('voters')
    .select('dob, gender');
  if (error) throw error;

  const now = new Date();
  const ageGroups = { youth: 0, mid: 0, mature: 0, senior: 0 };
  const genderCounts = { male: 0, female: 0, other: 0 };

  (voters || []).forEach((voter) => {
    // Age calculation
    const dob = new Date(voter.dob);
    const age = Math.floor((now.getTime() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
    if (age >= 18 && age <= 30) ageGroups.youth++;
    else if (age >= 31 && age <= 45) ageGroups.mid++;
    else if (age >= 46 && age <= 60) ageGroups.mature++;
    else if (age > 60) ageGroups.senior++;

    // Gender
    const g = voter.gender?.toLowerCase();
    if (g === 'male') genderCounts.male++;
    else if (g === 'female') genderCounts.female++;
    else genderCounts.other++;
  });

  return { ageGroups, genderCounts, total: voters?.length || 0 };
}

export async function getPartyAnalytics(partyId: number) {
  // Get voters who voted for this party (either first_vote active or second_vote)
  const { data: voters, error } = await supabase
    .from('voters')
    .select('dob, gender, first_vote, first_vote_deleted, second_vote');
  if (error) throw error;

  const now = new Date();
  const ageGroups = { youth: 0, mid: 0, mature: 0, senior: 0 };
  const genderCounts = { male: 0, female: 0, other: 0 };

  (voters || []).forEach((voter) => {
    // Determine active vote
    let activeVote: number | null = null;
    if (voter.second_vote) {
      activeVote = voter.second_vote;
    } else if (voter.first_vote && !voter.first_vote_deleted) {
      activeVote = voter.first_vote;
    }

    if (activeVote !== partyId) return;

    const dob = new Date(voter.dob);
    const age = Math.floor((now.getTime() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
    if (age >= 18 && age <= 30) ageGroups.youth++;
    else if (age >= 31 && age <= 45) ageGroups.mid++;
    else if (age >= 46 && age <= 60) ageGroups.mature++;
    else if (age > 60) ageGroups.senior++;

    const g = voter.gender?.toLowerCase();
    if (g === 'male') genderCounts.male++;
    else if (g === 'female') genderCounts.female++;
    else genderCounts.other++;
  });

  return { ageGroups, genderCounts };
}

// ============ REAL-TIME SUBSCRIPTION ============

export function subscribeToVotes(callback: () => void) {
  const channel = supabase
    .channel('votes-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'parties' }, callback)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'voters' }, callback)
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
