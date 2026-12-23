# Huable — 文档平台

## Tech Stack

- Next.js 16 (App Router, React 19, TypeScript)
- Tailwind CSS v4
- Drizzle ORM — SQLite (better-sqlite3) in dev, Cloudflare D1 in production
- OpenNext + Cloudflare Workers (deployment)

## Development

```bash
pnpm install
cp .env.local.example .env.local
pnpm migrate   # applies migrations to .data/huable.db
pnpm dev          # starts on http://localhost:7500
```

```bash
pnpm build        # production build
```

### Environment Variables (`.env.local`)

| Variable | Default | Description |
| ---------- | --------- | ------------- |
| `DB_PATH` | `./.data/huable.db` | Local SQLite database path |
| `NOTE_STORAGE_PATH` | `./.data/uploads` | Local file attachment storage |
| `DEV_USER_ID` | `dev-user-001` | Hardcoded dev user ID (dev auth only) |
| `DEV_USER_NAME` | `Dev User` | Hardcoded dev user display name |
| `CF_ACCESS_TEAM_DOMAIN` | _(none)_ | Cloudflare Access team domain, e.g. `yourteam.cloudflareaccess.com` |
| `CF_ACCESS_AUD` | _(none)_ | Cloudflare Access application Audience (AUD) tag |

> **Auth note:** In development, identity is read from the `dev_user_email`/`dev_user_name` cookies set by `/console/signin` (falling back to the `DEV_USER_*` env vars only after a request has already passed `isAuthenticated()`). In production, identity is read exclusively from a verified `CF-Access-Jwt-Assertion` header. The `sessions` table records login history only and is not used for authentication. All `/console` URLs are intended to be protected by Cloudflare Zero Trust.

## Project Structure

```
src/
  app/
    page.tsx                    # root redirect (reads Accept-Language)
    [lang]/
      layout.tsx
      page.tsx                  # public note feed (paginated + searchable)
      channels/
        page.tsx                # public channel list (paginated + searchable)
        [id]/page.tsx           # public channel detail with published notes
      notes/[id]/page.tsx       # public note detail (Markdown rendered)
      tools/[tool]/page.tsx     # SSG tool detail pages
      tools/page.tsx            # tools listing
    console/
      layout.tsx                # console html shell + language from cookie/header
      signin/page.tsx           # development-only sign-in form
      signout/page.tsx          # development-only sign-out
      (app)/                    # authenticated console pages, URLs stay /console/*
      api/                      # authenticated console APIs under /console/api/*
    api/
      channel/avatar/[channelId]/   # GET public channel avatar
      files/[noteId]/[filename]/    # GET serve attachment file
  components/
    ToolCard.tsx / ToolGrid.tsx
    SiteHeader.tsx / SiteFooter.tsx / LanguageSelector.tsx
    MarkdownContent.tsx         # renders Markdown with remark/rehype
    AttachmentPanel.tsx         # note attachment upload + list (client)
    ChannelAvatar.tsx           # avatar image with first-char fallback (client)
    ChannelAvatarUpload.tsx     # avatar upload widget for channel editor (client)
    ChannelSearch.tsx           # search input that updates ?q= param (client)
    UserProfileClient.tsx       # profile form (nickname, bio, avatar) (client)
  data/
    tools.ts                    # 6 tools × 2 languages content
    privacy.ts                  # 2-language privacy policy content
  db/
    schema.ts                   # Drizzle schema
    index.ts                    # getDb() — returns better-sqlite3 (dev) or D1 (prod)
    migrate.ts                  # runs Drizzle migrations; called by pnpm migrate
  lib/
    auth.ts                     # getCurrentUser() — Access JWT (prod) / dev cookies
    access-jwt.ts               # Cloudflare Access JWT verification
    session.ts                  # login history writer
    jwt.ts                      # JWT payload decode helper
    storage.ts                  # LocalStorageAdapter (dev) / R2 adapter (prod)
    language.ts                 # language list, Accept-Language parsing
    console-lang.ts             # console language from cookie then Accept-Language
    i18n.ts                     # t() lookup helper
  locales/
    en.json, zh.json            # UI strings
```

## Database

Drizzle ORM with SQLite (dev) and Cloudflare D1 (prod).

### Schema

| Table | Key columns |
| ------- | ------------- |
| `users` | `id`, `name`, `email`, `nickname`, `bio`, `sysrole`, `created_at` |
| `channels` | `id`, `user_id`, `name`, `description`, `approval_status`, `created_at` |
| `notes` | `id`, `user_id`, `channel_id`, `title`, `body`, `approval_status`, `created_at`, `updated_at` |
| `note_attachments` | `id`, `note_id`, `filename`, `mime_type`, `created_at` |
| `approval_events` | `id`, `type`, `note_id`, `channel_id`, `action`, `is_handled`, `handled_at`, `handled_by`, `result`, `created_at` |
| `sessions` | `id`, `user_id`, `created_at`, `expires_at`, `token_hash` (login history only) |

### Migrations

```bash
pnpm migrate    # dev: applies all pending migrations to .data/huable.db
```

## Publish workflow

Saving a note or channel (create or edit) only ever writes `approval_status = 'draft'` — it never
touches the review queue. Publishing is a separate, explicit action:

- Clicking **Publish** on a note opens a dialog to pick a target channel; clicking **Publish** on a
  channel just asks for confirmation.
- Non-admins move to `pending` and get an `approval_events` row for an admin to review at
  `/console/approvals`; admins go straight to `approved`.
- `approved`/`pending`/`rejected` content that gets edited and saved again reverts to `draft`
  (and voids any still-pending review), so publishing is always a conscious, separate step.
- A note is shown on public pages only when **both** the note itself and its channel are `approved`.

Migrations live in `./migrations/`. To apply them to D1 in production:

```bash
wrangler d1 execute huable-db --remote --file=./migrations/0000_complex_banshee.sql
wrangler d1 execute huable-db --remote --file=./migrations/0001_user_profile.sql
```

## Cloudflare Deployment

### Prerequisites

- A Cloudflare account with Workers, D1, and R2 enabled
- `wrangler` CLI authenticated: `wrangler login`
- A Zero Trust Access application covering the `/console` URL prefix, plus `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD`

### Create D1 Database

```bash
wrangler d1 create huable-db
```

Copy the `database_id` from the output and replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` in `wrangler.jsonc`.

### Create R2 Bucket

```bash
wrangler r2 bucket create huable-notes
```

### Build and Deploy

```bash
pnpm build
wrangler deploy
```
