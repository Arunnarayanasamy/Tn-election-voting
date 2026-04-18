# TN Election 2026 - Digital Ballot Opinion Poll

A real-time pre-election voting and analytics web application built with Next.js 14, Tailwind CSS, and Supabase.

## Features

- **Full-Stack Next.js 14**: Utilizing the App Router for server and client components.
- **Real-Time Analytics**: Built with Supabase for live vote counting and demographic analytics.
- **"Obsidian Lens" Design**: Ultra-modern, dark-first UI with glassmorphism, tonal layering, and smooth GSAP/Lenis scroll animations.
- **Voter Verification**: Registration form with age restriction (18+) and IP-based tracking to prevent multiple votes.
- **Vote Management**: Allows voters to cast a vote, delete it (once), and re-vote before permanently locking their choice.
- **Admin Dashboard**: Passcode-protected (default: `6332`) dashboard with detailed constituency results, charts (via Recharts), and participant data export (.xlsx).
- **i18n Support**: Full bilingual support (Tamil and English).
- **Result Day Switch**: Automatically switches to the public results dashboard after the April 21, 2026 deadline.

## Tech Stack

- **Framework**: Next.js 14 (App Router, React 19)
- **Styling**: Tailwind CSS v3, Framer Motion, GSAP
- **Database**: Supabase (PostgreSQL, Realtime)
- **Components**: shadcn/ui concepts, Lucide React icons
- **Charts**: Recharts
- **Scrolling**: @studio-freight/lenis

## Getting Started

### 1. Environment Variables

Create a `.env.local` file in the root of your project:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_ADMIN_PASSCODE=6332
```

### 2. Database Setup

Run the SQL script provided in `supabase-setup.sql` in your Supabase SQL Editor to create the necessary tables (`parties`, `voters`, `constituency_votes`) and set up Row Level Security (RLS) policies.

### 3. Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Project Structure

- `/src/app`: Next.js App Router pages (Home, Admin, API routes)
- `/src/components`: React components divided into `admin`, `shared`, and `voting`
- `/src/lib`: Utilities including Supabase client, i18n context, constants, and animation variants
- `/public/assets`: Party symbols and static assets

## Deployment

This project is configured to be seamlessly deployed on [Vercel](https://vercel.com). Simply import the repository and ensure the environment variables are set in the Vercel dashboard.

## License

This is an independent initiative created for future prediction and is not affiliated with any political party or the government.
