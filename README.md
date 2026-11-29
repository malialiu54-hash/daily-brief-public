# Daily Brief

An AI meeting assistant that automates the preparation before meetings and the write-up afterwards.

## The problem

Preparing for meetings and writing them up afterwards takes hours of manual work each week. With back-to-back meetings, prep gets skipped, context gets lost, action items slip and follow-up emails go out late or not at all. Daily Brief automates both ends: it generates a brief before each meeting, then a memo, action items and a follow-up email afterwards.

## What it does

- **Pre-meeting brief:** summarises who's attending, the purpose of the meeting and the key context before it starts.
- **Post-meeting memo:** turns notes into a clear memo with action items, owners and due dates.
- **Follow-up email:** drafts a professional email to attendees, plus a private recap for the executive only.
- **Dashboard:** shows upcoming meetings at a glance.
- **Login and roles:** secure email/password sign-in, with an admin area for managing the app.

## Built with

- Next.js (React, TypeScript)
- Tailwind CSS
- Supabase (database and authentication)
- Claude API by Anthropic (AI writing)
- Deployed on Railway

## My role

I spotted the need and designed and built the whole app myself: the interface, the database, the login system, the AI prompts and the deployment.

## Running it locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env.local` file containing your own Supabase project URL and keys, plus `ANTHROPIC_API_KEY`.
3. Set up the database by running `supabase-schema.sql` in your Supabase project.
4. Start the app:
   ```bash
   npm run dev
   ```
5. Open http://localhost:3000.
