# Scout Christmas Night – Stand-Up Suggestions

Next.js 15 + Supabase app. Public visitors can submit private suggestions. Only UUIDs listed in `admin_users` can sign in to `/admin` and read/manage suggestions or change the music URL.

## Important project structure
The repository root must contain `package.json`, `app/`, `lib/`, and `public/`. Do not set a nested Root Directory in Vercel; leave it as `./`.

## Setup
1. Create a Supabase project.
2. In SQL Editor, run all of `supabase.sql` once.
3. In Authentication > Users, create the admin email/password account.
4. Copy that user's UUID and run the final INSERT statement shown in the SQL file, replacing the placeholder.
5. Copy `.env.example` to `.env.local` and fill `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable/anon key only).
6. Push the project root to GitHub and import it in Vercel. Root Directory: `./`. Add the same two environment variables in Vercel, then redeploy.

## Music
In `/admin`, enter a direct public audio-file URL (MP3/WAV/OGG). Spotify/YouTube page URLs are not direct audio files and will not work in the HTML audio player. Browsers commonly block autoplay with sound until the visitor interacts; the envelope/CD button is the fallback. Autoplay cannot be guaranteed by a website.

Never put a Supabase service-role/secret key in frontend code or GitHub.
