# Student Directory Bot

Telegram bot (Next.js + MongoDB + grammY) for Vercel.
Admins see full student details. Everyone else sees only name and roll number.

## Structure

```
src/
  app/api/telegram/route.ts   webhook endpoint (thin)
  bot/
    index.ts                  creates bot, registers handlers
    auth.ts                   isAdmin, requireAdmin
    middleware.ts             DB connect + rate limit
    handlers/                 public, admin, callbacks, search, fallback
    views/                    cards, list, admin messages, help
  services/                   student, ratelimit, log (all DB logic)
  models/student.model.ts     mongoose schema
  lib/db.ts                   cached connection
  config/                     env + constants
  utils/                      text helpers, csv
scripts/                      convert (xlsx->json), seed, webhook
```

## Setup

1. Install

   ```powershell
   npm.cmd install
   ```

2. Create the bot in Telegram with @BotFather (`/newbot`) and copy the token.

3. Copy `.env.example` to `.env.local` and fill in `BOT_TOKEN`, `WEBHOOK_SECRET`, `MONGODB_URI`.
   Leave `ADMIN_IDS` empty for now.

4. Put your Excel file at `data/students.xlsx`, then:

   ```powershell
   npm.cmd run convert
   npm.cmd run seed
   ```

5. MongoDB Atlas: Network Access -> Add IP -> `0.0.0.0/0` (Vercel uses dynamic IPs).

6. Push to a **private** GitHub repo and import it in Vercel.
   Add the same env vars in Vercel (Settings -> Environment Variables), then deploy.

7. Register the webhook:

   ```powershell
   npm.cmd run webhook -- set https://your-app.vercel.app
   ```

8. Message your bot `/id`, copy your ID into `ADMIN_IDS` (Vercel + `.env.local`), and **redeploy**.

## Updating data

Edit `data/students.xlsx`, run `npm run convert` and `npm run seed`. No redeploy needed.

## Commands

Everyone: text search, `/start`, `/search`, `/clear`, `/id`, `/help`

Admin: `/stream`, `/college`, `/backlogs`, `/percent`, `/birthdays`, `/stats`, `/export [stream]`, `/logs`

## Notes

- Never commit `.env*` or anything in `data/`. They are in `.gitignore`.
- `/backlogs 0` matches students whose backlog value is exactly 0 (an `NA` in Excel becomes empty).

## Command menu

After deploying, open this once in your browser to fill the "/" menu in Telegram:

```
https://your-app.vercel.app/api/telegram?setup=YOUR_WEBHOOK_SECRET
```

## /clear

Deletes the last ~1000 messages (yours and the bot's) in the private chat.
Telegram only lets bots delete messages that are less than 48 hours old.
