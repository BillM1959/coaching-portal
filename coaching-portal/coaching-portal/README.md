# CoachSpace — Coaching Client Portal

A secure portal for business coaches to record notes, tasks, and goals for their clients.
- **Admins** can see all coaches and all clients
- **Coaches** can only see their assigned clients

---

## ✅ Step-by-Step Setup (No coding experience needed)

### STEP 1 — Set Up Supabase (Your Database)

1. Go to **https://supabase.com** and click "Start your project" (free account)
2. Click **"New Project"** — give it a name like `coaching-portal`
3. Choose a strong database password and save it somewhere safe
4. Wait ~2 minutes for your project to be created
5. In the left sidebar, click **"SQL Editor"**
6. Click **"New Query"**
7. Open the file `supabase/setup.sql` from this folder and **copy everything**
8. Paste it into the SQL Editor and click **"Run"**
9. You should see "Success. No rows returned" — that means it worked!

### STEP 2 — Get Your Supabase Credentials

1. In Supabase, go to **Settings → API** (gear icon in the sidebar)
2. Copy your **Project URL** (looks like `https://xxxx.supabase.co`)
3. Copy your **anon/public** key (a long string of characters)

### STEP 3 — Set Up the App Files

1. Copy the `.env.example` file and rename the copy to `.env.local`
2. Open `.env.local` and replace the two placeholder values with your actual Supabase URL and anon key:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key
   ```

### STEP 4 — Deploy to Vercel (Free Hosting)

1. Create a free account at **https://github.com** if you don't have one
2. Create a new repository called `coaching-portal` and upload all these files
3. Go to **https://vercel.com** and sign in with GitHub
4. Click **"Add New Project"** → import your `coaching-portal` repository
5. Before clicking Deploy, click **"Environment Variables"** and add:
   - `NEXT_PUBLIC_SUPABASE_URL` → your Supabase URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → your Supabase anon key
6. Click **Deploy** — in about 2 minutes you'll get a live URL!

### STEP 5 — Create Your First Admin User

1. In Supabase, go to **Authentication → Users**
2. Click **"Invite User"** and enter your own email
3. You'll receive an email — click the link and set a password
4. Now go to **Table Editor → profiles** in Supabase
5. Find your user row and change the `role` column from `coach` to `admin`
6. You're now an admin! Log in at your Vercel URL.

### STEP 6 — Add Coaches

1. In Supabase → **Authentication → Users**, click **"Invite User"**
2. Enter the coach's email address
3. They'll receive a login email automatically
4. Their role defaults to `coach` — no changes needed
5. They can log in and will only see clients assigned to them

### STEP 7 — Add Clients

Log in as admin and go to the **Admin Panel** to add clients and assign them to coaches.

---

## 🗂 File Structure

```
coaching-portal/
├── app/
│   ├── login/          # Login page
│   ├── dashboard/      # Home dashboard
│   ├── clients/        # Client list + detail pages
│   └── admin/          # Admin panel (admin-only)
├── components/
│   └── Sidebar.tsx     # Navigation sidebar
├── lib/
│   ├── supabase.ts     # Supabase client
│   └── types.ts        # TypeScript types
├── supabase/
│   └── setup.sql       # Database setup script
└── .env.example        # Environment variable template
```

---

## 💡 Tips

- **Forgot password?** Supabase handles this automatically — there's a "Forgot password" flow built in
- **Coach can't see a client?** Check in the Admin Panel that the client is assigned to that coach
- **Adding more admins?** Change their role to `admin` in Supabase → Table Editor → profiles
