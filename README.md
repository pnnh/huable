# Huable — 文件分享平台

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
pnpm test         # unit / route tests
```

### Environment Variables (`.env.local`)

| Variable | Default | Description |
| ---------- | --------- | ------------- |
| `DB_PATH` | `./.data/huable.db` | Local SQLite database path |
| `NOTE_STORAGE_PATH` | `./.data/uploads` | Local main-file and attachment storage |
| `AVATAR_STORAGE_PATH` | `./.data/avatars` | Local user/channel avatar storage |
| `DEV_USER_ID` | `dev-user-001` | Hardcoded dev user ID (dev auth only) |
| `DEV_USER_NAME` | `Dev User` | Hardcoded dev user display name |
| `DEV_USER_EMAIL` | `dev@local` | Hardcoded dev user email (dev auth only) |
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
      page.tsx                  # public file feed (paginated + searchable)
      channels/
        page.tsx                # public channel list (paginated + searchable)
        [id]/page.tsx           # public channel detail
      files/[id]/page.tsx       # public file detail
      notes/[id]/page.tsx       # legacy note URL, always 404
      tools/[tool]/page.tsx     # SSG tool detail pages
      tools/page.tsx            # tools listing
    console/
      layout.tsx                # console html shell + language from cookie/header
      signin/page.tsx           # development-only sign-in form
      signout/page.tsx          # development-only sign-out
      (app)/                    # authenticated console pages, URLs stay /console/*
        spaces/private/         # private file space
        files/                  # file editor, new note, upload
        channels/               # channel list, editor, channel file tree
        approvals/              # admin review queue
        users/                  # admin user list
        profile/                # current user profile
      api/                      # authenticated console APIs under /console/api/*
    api/
      channel/avatar/[channelId]/              # GET public channel avatar
      files/[fileId]/                          # GET public main file
      files/[fileId]/attachments/[filename]/   # GET public attachment
  components/
    ToolCard.tsx / ToolGrid.tsx
    SiteHeader.tsx / SiteFooter.tsx / LanguageSelector.tsx
    MarkdownContent.tsx         # renders Markdown with remark/rehype
    FileSpaceView.tsx / FilesTreeTable.tsx
    ChannelAvatar.tsx           # avatar image with first-char fallback (client)
    ChannelAvatarUpload.tsx     # avatar upload widget for channel editor (client)
    ChannelSearch.tsx           # search input that updates ?q= param (client)
    UserProfileClient.tsx       # profile form (nickname, bio, avatar) (client)
  data/
    tools.ts                    # 6 tools × 2 languages content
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
    file-path.ts                # key validation and virtual path helpers
    file-store.ts               # space listing, uniqueness, draft revert
    file-limits.ts              # file / attachment size and upload queue limits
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
| `files` | `id`, `user_id`, `channel_id`, `space_key`, `key`, `mime_type`, `size`, `body`, `approval_status`, `created_at`, `updated_at` |
| `file_attachments` | `id`, `file_id`, `filename`, `mime_type`, `size`, `created_at` |
| `approval_events` | `id`, `type` (`file` \| `channel`), `file_id`, `channel_id`, `action`, `is_handled`, `handled_at`, `handled_by`, `result`, `created_at` |
| `sessions` | `id`, `user_id`, `created_at`, `expires_at`, `token_hash` (login history only) |

Files belong to a channel or to the owner's private space (`space_key = 'private'`). Folders are virtual prefixes of `key`; empty folders are stored as `.keep` placeholders.

### Migrations

```bash
pnpm migrate    # dev: applies all pending migrations to .data/huable.db
```

Migrations live in `./migrations/` (`0000` … `0009`). To apply them to D1 in production, execute each file in journal order:

```bash
wrangler d1 execute huable-db --remote --file=./migrations/0000_complex_banshee.sql
wrangler d1 execute huable-db --remote --file=./migrations/0001_user_profile.sql
wrangler d1 execute huable-db --remote --file=./migrations/0002_add_sysrole.sql
wrangler d1 execute huable-db --remote --file=./migrations/0003_approval.sql
wrangler d1 execute huable-db --remote --file=./migrations/0004_channel_approval.sql
wrangler d1 execute huable-db --remote --file=./migrations/0005_note_directories.sql
wrangler d1 execute huable-db --remote --file=./migrations/0006_nasty_jane_foster.sql
wrangler d1 execute huable-db --remote --file=./migrations/0007_publish_approval_flow.sql
wrangler d1 execute huable-db --remote --file=./migrations/0008_session_login_history.sql
wrangler d1 execute huable-db --remote --file=./migrations/0009_files.sql
```

## Publish workflow

Saving a file or channel (create or edit) only ever writes `approval_status = 'draft'` — it never
touches the review queue. Publishing is a separate, explicit action:

- A private file cannot be published. After it is placed in a channel, **Publish** only changes approval status.
- Non-admins move to `pending` and get an `approval_events` row for an admin to review at
  `/console/approvals`; admins go straight to `approved`.
- Changing a file's channel or key, or editing content or attachments, reverts it to `draft`
  and voids any still-pending review.
- A channel can be deleted only after every file in that channel has been moved or deleted.
- A file is shown on public pages only when **both** the file itself and its channel are `approved`. `.keep` is never public.

Main-file upload accepts any type, max 15 MB per file, queue size 10, concurrency 2. Attachments are limited to 10 MB and 10 per main file.

## Cloudflare Deployment

### Prerequisites

- A Cloudflare account with Workers, D1, and R2 enabled
- `wrangler` CLI authenticated: `wrangler login`
- A Zero Trust Access application covering the `/console` URL prefix, plus `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD`

### Create D1 Database

```bash
wrangler d1 create huable-db
```

Copy the `database_id` from the output and replace the `database_id` in `wrangler.jsonc` if you are creating a new database. The current repo already points at `huable-db`.

### Create R2 Bucket

```bash
wrangler r2 bucket create huable-notes
```

### Build and Deploy

```bash
pnpm build
wrangler deploy
```
