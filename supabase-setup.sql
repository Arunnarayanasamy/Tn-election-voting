-- =====================================================
-- TN ELECTION 2026 - DATABASE SETUP SCRIPT
-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/tcmbwamyxdoekpjsrsnz/sql/new
-- =====================================================

-- Create parties table
CREATE TABLE IF NOT EXISTS parties (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  candidate_name TEXT NOT NULL,
  symbol_path TEXT NOT NULL,
  total_votes INTEGER DEFAULT 0
);

-- Insert party data
INSERT INTO parties (id, name, candidate_name, symbol_path, total_votes) VALUES
(1, 'DMK', 'M.K. Stalin', '/assets/dmk.png', 0),
(2, 'AIADMK', 'Edappadi K. Palaniswami', '/assets/aiadmk.png', 0),
(3, 'NTK', 'Seeman', '/assets/ntk.png', 0),
(4, 'TVK', 'Joseph Vijay', '/assets/tvk.png', 0),
(5, 'NOTA', 'NOTA', '/assets/nota.png', 0)
ON CONFLICT (id) DO NOTHING;

-- Create voters table
CREATE TABLE IF NOT EXISTS voters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  dob DATE NOT NULL,
  gender TEXT NOT NULL,
  constituency TEXT NOT NULL,
  ip_address TEXT NOT NULL,
  first_vote INTEGER REFERENCES parties(id),
  first_vote_deleted BOOLEAN DEFAULT FALSE,
  second_vote INTEGER REFERENCES parties(id),
  voted_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create constituency_votes table
CREATE TABLE IF NOT EXISTS constituency_votes (
  id SERIAL PRIMARY KEY,
  constituency_name TEXT NOT NULL,
  party_id INTEGER REFERENCES parties(id),
  vote_count INTEGER DEFAULT 0,
  UNIQUE(constituency_name, party_id)
);

-- Enable RLS
ALTER TABLE parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE voters ENABLE ROW LEVEL SECURITY;
ALTER TABLE constituency_votes ENABLE ROW LEVEL SECURITY;

-- Create policies for anonymous access
CREATE POLICY "Allow anonymous read parties" ON parties FOR SELECT USING (true);
CREATE POLICY "Allow anonymous update parties" ON parties FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous read voters" ON voters FOR SELECT USING (true);
CREATE POLICY "Allow anonymous insert voters" ON voters FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update voters" ON voters FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous read constituency_votes" ON constituency_votes FOR SELECT USING (true);
CREATE POLICY "Allow anonymous insert constituency_votes" ON constituency_votes FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update constituency_votes" ON constituency_votes FOR UPDATE USING (true);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE parties;
ALTER PUBLICATION supabase_realtime ADD TABLE voters;
