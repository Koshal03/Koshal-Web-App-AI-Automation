# Deploy steps  (Netlify = frontend, Vercel = backend, Supabase = database)

Folder layout (put both in ONE GitHub repo):
  backend/            -> Vercel
  frontend/           -> Netlify   (copy css/ and icons/ from your old project, see below)
  netlify.toml

## Copy from your OLD project (unchanged files)
  static/css/style.css    -> frontend/css/style.css
  static/js/main.js       -> frontend/js/main.js
  static/icons/*.png      -> frontend/icons/

## 1. Supabase
1. supabase.com -> New project.
2. SQL Editor -> paste backend/supabase.sql -> Run.
3. Project Settings -> API: copy "Project URL" and the "service_role" key (secret!).

## 2. Vercel (backend)
1. vercel.com -> Add New Project -> pick the repo.
2. Root Directory = backend
3. Environment Variables: SUPABASE_URL, SUPABASE_SERVICE_KEY, ALLOWED_ORIGINS (add after step 3).
4. Deploy. Open https://YOUR-BACKEND.vercel.app/api/health  -> should show supabase: true

## 3. Netlify (frontend)
1. Edit frontend/js/config.js -> put your Vercel URL in API.
2. netlify.com -> Add new site -> pick the repo (netlify.toml sets publish = frontend).
3. Copy the Netlify URL, go back to Vercel and set ALLOWED_ORIGINS=https://your-site.netlify.app, then Redeploy.

## Read messages
Supabase -> Table Editor -> messages.
