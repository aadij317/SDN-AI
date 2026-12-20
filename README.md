# SDN AI Solutions site

Static site (index.html) + one serverless function (api/contact.js). No build step, no dependencies.

## Deploy
1. Push this folder to a GitHub repo.
2. Vercel: Add New Project, import the repo, Deploy (framework: Other).
3. Supabase: create a project, open SQL Editor, run supabase.sql.
4. Resend: sign up with the SAME email you want to receive enquiries on, create an API key.
5. Vercel: Project Settings, Environment Variables, add the ones below, then Redeploy.

## Environment variables (set in Vercel only, never commit them)
- RESEND_API_KEY
- CONTACT_TO_EMAIL        e.g. sdnai.official@gmail.com
- CONTACT_FROM_EMAIL      optional; needs a verified domain in Resend. Default: onboarding@resend.dev
- SUPABASE_URL            e.g. https://xxxx.supabase.co
- SUPABASE_SERVICE_ROLE_KEY   server only, never put this in index.html

Note: until you verify a domain in Resend, onboarding@resend.dev can only deliver to the email of your own Resend account.
Enquiries are stored in Supabase (Table Editor, enquiries) and emailed. If one of the two fails, the other still succeeds.

## SEO
URLs in index.html, robots.txt and sitemap.xml use https://sdnai.vercel.app. If your Vercel project gets a different URL or a custom domain, find and replace it in those three files.
