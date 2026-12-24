# Deploy
## Services
1. Neon: create a project near your users, copy the **pooled** URL (`-pooler`, `sslmode=require`).
2. Clerk: create an app, enable sign-in methods, copy both keys.
## Local
Use an empty database: this schema replaces the earlier agents version. Delete any old `db/migrations` folder first.
1. `npm install`, then fill in `.env`; check with `git check-ignore -v .env` (after `git init`).
2. `npm run db:generate && npm run db:migrate`. Optional: `npm run db:seed`.
3. `npm i -g vercel`, then `vercel dev` (port 3000). Plain `npm run dev` does not serve `/api`.
## Vercel
1. Commit `package-lock.json`. Review `git diff --cached` for secrets, then push to GitHub.
2. Import the repo. Preset: Vite. Build: `npm run build`. Output: `dist`.
3. Settings → Environment Variables: add each variable for Development, Preview and Production separately. Use separate databases and keys for Production.
4. Set `AUTHORIZED_PARTIES` to your production origin in Production; leave it unset for Preview.
5. Clerk production keys need a domain you own; use development keys on `*.vercel.app`.
6. Run migrations against each database, then redeploy.
## Smoke test
`/api/health`; sign up, in and out; create, edit, delete; refresh a deep URL. Request without a token: 401. PUT another user's item ID: 404.
## Troubleshooting
- Peer dependency errors: upgrade the named package; use `--legacy-peer-deps` only as a last resort.
- 401: keys from the same Clerk app, correct `AUTHORIZED_PARTIES`, accurate device clock.
- Missing variables on Preview: check the scope, redeploy.
- Deep link 404: check `vercel.json`.
- Slow or failed first query: Neon may be waking; retry, and confirm the pooled URL.
