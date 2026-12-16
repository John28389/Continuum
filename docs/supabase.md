# Supabase

Two environments: a **local** stack in Docker used for all development and
testing, and a **cloud** project used by the deployed application.

The local stack is the default. Migrations and the invariant suite are verified
there before anything reaches the cloud. The cloud project is only required from
the authentication milestone onward.

---

## Local development

Requires Docker running. The Supabase CLI is a dev dependency, so no global
install is needed.

```bash
npm run db:start
```

```bash
npm run db:reset
```

```bash
npm run db:types
```

`db:reset` drops the local database, re-applies every migration, and re-runs the
seed. It must stay idempotent. If seed data starts violating a constraint, the
seed is wrong, not the constraint.

`db:types` regenerates `lib/db/types.ts`. That file is generated output and is
never hand-edited.

Run the adversarial invariant suite with:

```bash
npm run test:db
```

Stop the stack with `npm run db:stop`.

---

## Cloud project — manual setup

These steps require the dashboard and are performed by the repository owner.
Nothing here is automated, and no credential is ever pasted into a chat.

### 1. Create the project

In the Supabase dashboard, create a project. Choose a region close to you. Save
the database password in a password manager — it is shown once and is not
recoverable from the dashboard.

### 2. Copy the API credentials

Project Settings, then API. Two values are needed:

- the **Project URL**
- the **public key** — the one intended for browser use

Confirm the exact key names shown in the dashboard against `.env.example` before
filling it in; Supabase has been migrating this naming, and the current
dashboard is authoritative.

The **service-role key is not used by this application** and must not be copied
anywhere. It bypasses row level security entirely.

### 3. Fill in the local environment file

Copy `.env.example` to `.env.local` and paste the two values in. `.env.local` is
git-ignored and must stay local.

```bash
cp .env.example .env.local
```

### 4. Decide who can register

Anyone can create an account at `/signup` while registration is open. Row
level security keeps each account's data to itself, so other people's accounts
never see yours, but an open URL does mean strangers can register.

- **Open registration:** Authentication, then Providers, then Email (or the
  Sign In / Providers page in newer dashboards): turn on "Allow new users to
  sign up".
- **Closed registration:** turn it off and create accounts by hand under
  Authentication, then Users. The sign-up form then says registration is
  closed.

**E-mail.** The project's built-in mail sender only delivers to members of the
Supabase team, a few messages an hour. For people outside the team, either:

- set up a mail provider under Authentication, then SMTP Settings (Resend,
  Brevo and others have free tiers), which is also what makes "Esqueci a senha"
  work for them; or
- turn off "Confirm email", so new accounts are signed in at once. Recovery
  e-mails still need a mail provider.

**Bots.** With registration open, consider Authentication, then Attack
Protection: a CAPTCHA, and leaked-password protection where the plan allows.

### 5. Configure the URLs

Authentication, then URL Configuration. Set the Site URL and add redirect URLs
for `http://localhost:3000` during development and for the production domain once
it exists. The links in sign-up and recovery e-mails land on `/auth/confirm`, so
the list must include `https://<your-domain>/auth/confirm` (or
`https://<your-domain>/**`); otherwise the auth service sends people to the Site
URL and the link does nothing. A mismatch here shows up as a login that loops back to the sign-in
page.

### 6. Apply the schema

After the local suite is green, the owner applies migrations to the cloud
project:

```bash
npx supabase db push
```

This applies pending local migrations to the linked cloud project. It changes
schema on the real database and is not trivially reversible. Confirm
`npm run db:reset && npm run test:db` is green locally first.

---

## Environment variables

| Variable                        | Where            | Notes                                     |
| ------------------------------- | ---------------- | ----------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | local and Vercel | Public. Safe in the browser bundle        |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | local and Vercel | Public. Protected by row level security   |
| `SUPABASE_ACCESS_TOKEN`         | local only       | CLI use. Never added to Vercel            |
| `SUPABASE_DB_URL`               | local only       | Optional override for the invariant suite |

The `NEXT_PUBLIC_` prefix means "compiled into the browser bundle". It is not a
naming convention — it is a disclosure. Nothing sensitive ever receives it.

For Vercel, the owner adds the two public variables to Production and Preview
through the dashboard.

---

## Security posture

- Row level security on every table, enabled in the same migration that creates
  the table. A schema guard test fails the build if a table is added without it.
- Policies scope to `user_id = auth.uid()`, with `WITH CHECK` on every write
  policy — `USING` alone would let a user write rows owned by someone else.
- Functions are `SECURITY INVOKER` so RLS still applies. `SECURITY DEFINER`
  bypasses it and is treated as a defect.
- `audit_events` has select and insert policies and deliberately no update or
  delete policy.
- The service-role key is absent from the architecture by design.

---

## Troubleshooting

**`db:start` fails.** Docker is not running, or ports are taken by another local
Postgres. Port assignments live in `supabase/config.toml`.

**Login loops back to sign-in.** Redirect URLs in the dashboard do not match the
origin being used.

**Local and cloud schemas disagree.** Something was changed by hand in the
dashboard. Reconcile by writing a migration; never patch the cloud directly.

**`test:db` reports psql missing.** The local stack ships one, but it may not be
on `PATH`. Set `SUPABASE_DB_URL` and ensure a `psql` client is available.

**Docker Desktop fails to start with an Inference manager error.** If the
engine never comes up and the error names a file under
`AppData\Local\Docker\run\dockerInference` that cannot be removed, a stale
socket entry is blocking service startup. Symptoms: `docker ps` returns HTTP
500 or reports a missing named pipe, and `docker pull` hangs indefinitely even
for a tiny image. Fix by quitting Docker Desktop entirely, deleting that file,
and starting it again; if the file cannot be deleted because it is held open,
reboot, or turn off Docker Model Runner under Settings, Beta features.
