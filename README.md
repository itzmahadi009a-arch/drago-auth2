# DRAGO AUTH — Vercel Starter

A premium dark-red DRAGO AUTH starter with a React dashboard, Vercel serverless API routes, Neon PostgreSQL integration, registration/login, application management, license generation, and license verification.

## Included and working in this starter

- Responsive React + TypeScript dashboard UI
- DRAGO favicon/logo URL configured
- Neon PostgreSQL serverless connection
- Registration with bcrypt password hashing
- Login with signed JWT
- Authenticated `/api/me`
- Create/list applications (owner-scoped)
- Generate license keys (owner-scoped)
- Verify license and bind device identifier
- Initial PostgreSQL schema

## Not yet implemented

The navigation includes planned modules for Users, full subscription management, admin role management, audit-log UI, SDK downloads, and advanced firewall controls. They are not represented as completed features. Add and test them before using this as a public production SaaS.

## Requirements

- Node.js 20+
- GitHub account
- Vercel account
- Neon PostgreSQL project

## 1. Run locally

```bash
npm install
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Set `DATABASE_URL` to your Neon **pooled** connection string and set `JWT_SECRET` to a long random secret (32+ characters).

Create the database tables by running `database/schema.sql` in the Neon SQL Editor.

Then:

```bash
npm run dev
```

Open the local URL shown by Vite. Vite's dev server does not automatically run Vercel `/api` functions. For local API testing, install Vercel CLI and run `vercel dev` after linking the project:

```bash
npm i -g vercel
vercel dev
```

## 2. Create Neon database

1. Open https://neon.com/ and create a project.
2. Open the project dashboard and choose **Connect**.
3. Enable connection pooling and copy the pooled connection string (hostname contains `-pooler`).
4. Open SQL Editor and run the complete `database/schema.sql`.
5. Keep the connection string private.

Neon recommends pooled endpoints for serverless request traffic. Use a direct connection only for schema migration/admin tasks where needed.

## 3. Push to GitHub

1. Create a new GitHub repository named `drago-auth`.
2. Extract this ZIP.
3. Open a terminal in the extracted project folder.
4. Run:

```bash
git init
git add .
git commit -m "Initial DRAGO AUTH project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/drago-auth.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

## 4. Deploy to Vercel

1. Open https://vercel.com/new
2. Import the `drago-auth` GitHub repository.
3. Framework preset should detect Vite.
4. Build command: `npm run build`
5. Output directory: `dist`
6. Add these Environment Variables in Project Settings → Environment Variables:

`DATABASE_URL` = Neon pooled connection string

`JWT_SECRET` = long random secret, minimum 32 characters

`APP_ORIGIN` = your Vercel production URL (optional in this starter)

7. Deploy.
8. Open `https://YOUR-PROJECT.vercel.app/api/health`.
9. Confirm the response says `"database":"connected"`.

## 5. First use

1. Open your deployed website.
2. Register an account.
3. Sign in.
4. Select **New application**.
5. Create an application.
6. Use the authenticated API to generate licenses.

## API endpoints included

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/me`
- `GET /api/applications`
- `POST /api/applications`
- `POST /api/licenses/generate`
- `POST /api/licenses/verify`

## Important security notes

- The first registered account receives the `USER` role. This starter does not implement an owner bootstrap flow yet. Before public launch, create a secure one-time owner bootstrap process and disable it after use.
- JWTs are stored in browser localStorage in this starter for simplicity. For a production SaaS, move to secure, HttpOnly, SameSite cookies and add CSRF protection.
- Add distributed rate limiting (for example, a shared Redis-compatible service) before public exposure. In-memory limits are not reliable across serverless instances.
- Add email verification, password reset, refresh-token rotation, audit logging, admin controls, and comprehensive tests before production.
- License verification currently hashes a client-supplied device identifier. It is a basic device binding mechanism, not tamper-proof HWID protection.
- Never put database credentials, JWT secrets, or master API secrets in frontend code or a public SDK.
- Vercel Hobby plan terms and usage limits apply. Check current Vercel plan rules before commercial use.

This is a deployable foundation, not a claim that every KeyAuth feature is already complete.
