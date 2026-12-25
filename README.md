# CritBoard — Team & Client Review Hub

A lightweight design and engineering critique board for student project teams, hackathons, and freelance client reviews—so screenshots, live previews, and sign-offs don't get buried in chat threads.

## What Works Live
- **Review Status Workflow:** Tag posts as `Needs review`, `Changes requested`, `Approved`, or `Shipped`, filter the main feed by status, and flip status live from any review thread.
- **1-Click Instant Demo Workspace:** First visit auto-seeds realistic student capstone, Makerspace, and freelance client threads so reviewers can jump straight in with zero signup wall (`NEXT_PUBLIC_DEMO_MODE=true`).
- **Nightly Auto-Reset Cron:** Built-in `/api/cron/reset-demo` endpoint (protected by `CRON_SECRET`) keeps the public demo clean via Vercel Cron.
- **Full Stack Collaboration:** Rich-text Lexical editor with slash commands and `@mentions`, threaded comments, emoji reactions, project channels, live URL links, and Vercel Blob image/video uploads.

## Tech Stack
Next.js 15 (App Router) · TypeScript · tRPC v11 · Prisma · PostgreSQL (Neon) · NextAuth v5 · Lexical · Tailwind CSS

## Deploy Free (Vercel + Neon Postgres + Vercel Blob)
1. Create a free PostgreSQL database on [Neon](https://neon.tech) and copy `DATABASE_URL`.
2. Import this repo on [Vercel](https://vercel.com) and add a free **Vercel Blob** store (`BLOB_READ_WRITE_TOKEN`).
3. Set environment variables:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET` (`openssl rand -base64 32`)
   - `NEXTAUTH_URL` (`https://your-app.vercel.app`)
   - `NEXT_PUBLIC_DEMO_MODE=true`
   - `CRON_SECRET` *(optional, for nightly demo resets)*
4. Deploy — Vercel runs `prisma migrate deploy && next build` automatically. On first visit to `/sign-in`, the demo workspace seeds itself automatically.

## License
MIT License. See [LICENSE](./LICENSE) if included.
