'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/shared/Header';
import VoterRegistryForm from '@/components/voting/VoterRegistryForm';
import PartyCard from '@/components/voting/PartyCard';
import VoteConfirmationModal from '@/components/voting/VoteConfirmationModal';
import DeleteVoteModal from '@/components/voting/DeleteVoteModal';
import ImportantNotes from '@/components/voting/ImportantNotes';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { useTranslation } from '@/lib/i18n';
import { PARTIES, VOTING_DEADLINE } from '@/lib/constants';
import { getVoterByIP, registerAndVote, deleteVote, castSecondVote, getPartyResults, subscribeToVotes } from '@/lib/api';
import { getStoredVoterData, setStoredVoterData, getClientIP, VoterState } from '@/lib/voter-tracking';
import { staggerContainer, fadeInUp } from '@/lib/animations';
import { Trash2 } from 'lucide-react';

export default function HomePage() {
  const { t, language } = useTranslation();
  const [isAfterDeadline, setIsAfterDeadline] = useState(false);
  const [voterState, setVoterState] = useState<VoterState>('not_registered');
  const [voterId, setVoterId] = useState<string | null>(null);
  const [voterConstituency, setVoterConstituency] = useState<string>('');
  const [selectedPartyId, setSelectedPartyId] = useState<number | null>(null);
  const [partyVotes, setPartyVotes] = useState<Record<number, number>>({});
  const [totalVotes, setTotalVotes] = useState(0);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSecondVoteConfirmation, setIsSecondVoteConfirmation] = useState(false);
  const [clientIP, setClientIP] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const voterFormDataRef = useRef<{ name: string; dob: string; gender: string; constituency: string } | null>(null);

  // Check deadline
  useEffect(() => {
    const now = new Date();
    setIsAfterDeadline(now >= VOTING_DEADLINE);
  }, []);

  // Fetch party votes
  const fetchPartyVotes = useCallback(async () => {
    try {
      const results = await getPartyResults();
      const votes: Record<number, number> = {};
      let total = 0;
      results.forEach((p: { id: number; total_votes: number }) => {
        votes[p.id] = p.total_votes || 0;
        total += p.total_votes || 0;
      });
      setPartyVotes(votes);
      setTotalVotes(total);
    } catch (err) {
      console.error('Failed to fetch results:', err);
    }
  }, []);

  // Initialize
  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      const ip = await getClientIP();
      setClientIP(ip);

      // Check stored data
      const stored = getStoredVoterData();
      if (stored) {
        setVoterId(stored.id);
        setVoterState(stored.state);
        setVoterConstituency(stored.constituency);
        setIsRegistered(true);
        if (stored.state === 'first_voted') {
          setSelectedPartyId(stored.firstVotePartyId);
        } else if (stored.state === 'second_voted') {
          setSelectedPartyId(stored.secondVotePartyId);
        }
      } else {
        // Check DB by IP
        try {
          const voter = await getVoterByIP(ip);
          if (voter) {
            let state: VoterState = 'registered';
            let selParty: number | null = null;
            if (voter.second_vote) {
              state = 'second_voted';
              selParty = voter.second_vote;
            } else if (voter.first_vote_deleted) {
              state = 'vote_deleted';
            } else if (voter.first_vote) {
              state = 'first_voted';
              selParty = voter.first_vote;
            }
            setVoterId(voter.id);
            setVoterState(state);
            setSelectedPartyId(selParty);
            setVoterConstituency(voter.constituency);
            setIsRegistered(true);
            setStoredVoterData({
              id: voter.id,
              name: voter.name,
              constituency: voter.constituency,
              state,
              firstVotePartyId: voter.first_vote,
              secondVotePartyId: voter.second_vote,
            });
          }
        } catch {}
      }

      await fetchPartyVotes();
      setIsLoading(false);
    };

    init();
  }, [fetchPartyVotes]);

  // Real-time subscription
  useEffect(() => {
    const unsubscribe = subscribeToVotes(() => {
      fetchPartyVotes();
    });
    return unsubscribe;
  }, [fetchPartyVotes]);

  // Handle form submission (registration)
  const handleRegister = (data: { name: string; dob: string; gender: string; constituency: string }) => {
    setVoterConstituency(data.constituency);
    setIsRegistered(true);
    // Store temporary registration data
    setStoredVoterData({
      id: '',
      name: data.name,
      constituency: data.constituency,
      state: 'registered',
      firstVotePartyId: null,
      secondVotePartyId: null,
    });
    setVoterState('registered');
    // We'll store the full registration data for when they vote
    voterFormDataRef.current = data;
  };

  // Handle vote selection (toggle)
  const handleVoteSelect = (partyId: number) => {
    if (voterState === 'second_voted') return;
    setSelectedPartyId(partyId);
  };

  // Handle submit vote
  const handleSubmitVote = async () => {
    if (!selectedPartyId) return;

    try {
      if (voterState === 'registered' || voterState === 'not_registered') {
        // First vote
        const formData = voterFormDataRef.current;
        if (!formData) return;

        const voter = await registerAndVote({
          name: formData.name,
          dob: formData.dob,
          gender: formData.gender,
          constituency: formData.constituency,
          ip_address: clientIP,
          first_vote: selectedPartyId,
        });

        setVoterId(voter.id);
        setVoterState('first_voted');
        setIsSecondVoteConfirmation(false);
        setStoredVoterData({
          id: voter.id,
          name: formData.name,
          constituency: formData.constituency,
          state: 'first_voted',
          firstVotePartyId: selectedPartyId,
          secondVotePartyId: null,
        });
      } else if (voterState === 'vote_deleted') {
        // Second vote (final)
        await castSecondVote(voterId!, selectedPartyId, voterConstituency);
        setVoterState('second_voted');
        setIsSecondVoteConfirmation(true);
        const stored = getStoredVoterData();
        if (stored) {
          setStoredVoterData({
            ...stored,
            state: 'second_voted',
            secondVotePartyId: selectedPartyId,
          });
        }
      }

      setShowConfirmation(true);
      await fetchPartyVotes();
    } catch (err) {
      console.error('Vote failed:', err);
    }
  };

  // Handle delete vote
  const handleDeleteVote = async () => {
    if (!voterId || !selectedPartyId) return;

    try {
      await deleteVote(voterId, selectedPartyId, voterConstituency);
      setVoterState('vote_deleted');
      setSelectedPartyId(null);
      setShowDeleteConfirm(false);

      const stored = getStoredVoterData();
      if (stored) {
        setStoredVoterData({
          ...stored,
          state: 'vote_deleted',
        });
      }

      await fetchPartyVotes();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  // After deadline — show public results
  if (isAfterDeadline) {
    return <AdminDashboard isPublic={true} />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--background)' }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-8 h-8 rounded-full"
          style={{ border: '2px solid var(--surface-variant)', borderTopColor: 'var(--primary)' }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <h1 className="display-lg mb-2" style={{ color: 'var(--on-surface)' }}>
            {language === 'ta' ? 'தமிழ்நாடு மாநில தேர்தல்' : 'Tamilnadu State Election'}
          </h1>
          <p className="headline-md" style={{ color: 'var(--primary)' }}>
            {t('app.subtitle')}
          </p>
        </motion.div>

        {/* Voter Registry Form */}
        {!isRegistered && (
          <VoterRegistryForm onSubmit={handleRegister} />
        )}

        {/* Voting Section */}
        {isRegistered && (
          <>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center body-md mb-6"
            >
              {t('vote.select')}
            </motion.p>

            {/* Delete Vote Button */}
            <div className="flex justify-center mb-6">
              <motion.button
                whileHover={voterState === 'first_voted' ? { scale: 1.05 } : {}}
                whileTap={voterState === 'first_voted' ? { scale: 0.95 } : {}}
                onClick={() => voterState === 'first_voted' && setShowDeleteConfirm(true)}
                disabled={voterState !== 'first_voted'}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all"
                style={{
                  background: voterState === 'first_voted' ? 'rgba(255, 113, 108, 0.15)' : 'var(--surface-variant)',
                  color: voterState === 'first_voted' ? 'var(--error)' : 'var(--on-surface-variant)',
                  opacity: voterState === 'second_voted' ? 0.3 : voterState === 'first_voted' ? 1 : 0.5,
                  cursor: voterState === 'first_voted' ? 'pointer' : 'not-allowed',
                }}
              >
                <Trash2 size={14} />
                {language === 'ta' ? 'வாக்கை நீக்கு' : 'Delete Vote'}
              </motion.button>
            </div>

            {/* Party Cards */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              {PARTIES.map((party) => (
                <PartyCard
                  key={party.id}
                  party={party}
                  isSelected={selectedPartyId === party.id}
                  percentage={totalVotes > 0 ? ((partyVotes[party.id] || 0) / totalVotes) * 100 : 0}
                  totalVotes={partyVotes[party.id] || 0}
                  onVote={handleVoteSelect}
                  disabled={voterState === 'second_voted'}
                />
              ))}
            </motion.div>

            {/* Submit Vote Button */}
            {voterState !== 'second_voted' && selectedPartyId && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-center mt-8"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSubmitVote}
                  className="px-8 py-3.5 rounded-full font-semibold text-sm gradient-primary"
                  style={{ color: 'var(--on-primary)' }}
                >
                  {t('vote.submit')}
                </motion.button>
              </motion.div>
            )}

            {/* Locked Message */}
            {voterState === 'second_voted' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center mt-6"
              >
                <p className="body-md" style={{ color: 'var(--primary)' }}>
                  {language === 'ta'
                    ? '🔒 உங்கள் வாக்கு நிரந்தரமாக பதிவு செய்யப்பட்டது'
                    : '🔒 Your vote has been permanently recorded'}
                </p>
              </motion.div>
            )}
          </>
        )}

        {/* Important Notes */}
        <ImportantNotes />
      </main>

      {/* Modals */}
      <VoteConfirmationModal
        isOpen={showConfirmation}
        onClose={() => setShowConfirmation(false)}
        isSecondVote={isSecondVoteConfirmation}
      />

      <DeleteVoteModal
        isOpen={showDeleteConfirm}
        onConfirm={handleDeleteVote}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
}
