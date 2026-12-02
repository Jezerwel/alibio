# Leave the static export: Next.js on Vercel with Supabase

The site was a static export with no server, by design. The **Dashboard** and the **Direct channel** need a database, **Staff** sign-in, private file storage and a scheduled job, so the site now runs as a Next.js server on Vercel, which already hosts it. Supabase supplies Postgres, Auth and Storage. We chose Supabase over Neon + Auth.js + Vercel Blob because one provider covers all three needs, and its row-level security keeps **Proof of identity** files away from the public without extra code.

## Consequences

- `output: 'export'` is gone: `next build` no longer writes a static `out/` for any host, and GitHub Pages can no longer serve the site. `withBase` stays harmless with no base path set.
- Timed jobs run from Postgres (pg_cron + pg_net calling the site with a shared secret), so they do not depend on Vercel's cron limits.
- The site now has secrets (Supabase keys) and personal data to protect.
