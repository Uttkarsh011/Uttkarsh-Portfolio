# Admin User Setup (Private — Never Commit Your User ID)

You should already have an admin account created under **Authentication -> Users** in your Supabase Dashboard.

Do **not** paste your user UUID into any file inside this repository. Instead, run a single query directly in the Supabase SQL Editor:

## Steps

1. Open your project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. In the left sidebar, go to **Authentication** -> **Users**.
3. Copy the **User UID** (UUID) for your admin account.
4. Go to **SQL Editor** -> **New query**, paste the query below, replace `YOUR-AUTH-USER-UUID` with your copied UUID, and click **Run**:

```sql
INSERT INTO public.admin_users (user_id)
VALUES ('YOUR-AUTH-USER-UUID')
ON CONFLICT (user_id) DO NOTHING;
```

5. Verify it worked (only returns `1` row inside SQL Editor; `anon` and normal users cannot read `admin_users` through the API):

```sql
SELECT id, created_at FROM public.admin_users;
```
