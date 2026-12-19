# Neamet Women's Fashion Boutique

A complete, professional women's clothing e-commerce website built with **React + TypeScript + Vite + Tailwind CSS + Supabase**.

The shop owner can manage products, images, categories, prices, and settings from a secure admin dashboard (no programming knowledge needed). Customers can browse products and place orders via WhatsApp.

## Features

- Elegant, responsive boutique design (mobile / tablet / desktop)
- English + Dari (فارسی/دری) language toggle with full RTL support for Dari
- Home page with hero, categories, new arrivals, featured products, and offer banner
- Shop page with search, category filter, price filter, sort, and new-arrivals filter
- Product details page with image gallery, sizes, colors, stock, and WhatsApp order button
- WhatsApp order message includes product name, price, selected size, and selected color
- Secure admin dashboard (Supabase Auth + `admin_users` table + Row Level Security)
- Admin can add/edit/delete products, upload multiple images, manage stock/sizes/colors/categories, and update shop settings
- Easy photo management: upload from phone/computer, multiple photos, preview, progress, replace, delete, set main photo, auto-optimization
- Supabase database + Supabase Storage for real persistent data
- GitHub Pages deployment via GitHub Actions
- GitHub Actions build workflow that produces a downloadable production build artifact (no local Node.js required)
- Sample products shown automatically until Supabase is connected (so the site looks complete during setup)

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router (HashRouter for GitHub Pages compatibility)
- Supabase (Auth, Postgres Database, Storage)
- Lucide React icons
- GitHub Actions + GitHub Pages

## Project Structure

```
neamet/
  .github/workflows/build.yml    # Builds on push and uploads dist artifact (downloadable)
  .github/workflows/deploy.yml   # GitHub Pages deployment workflow
  public/
    favicon.svg
    manifest.webmanifest
    sw.js
    icon-192.png
    icon-512.png
    apple-touch-icon.png
  src/
    components/                  # UI components (Header, Footer, ProductCard, etc.)
    lib/                         # Supabase client, auth, i18n, API, types, sample data
    pages/                       # Public pages
    pages/admin/                 # Admin dashboard pages
    App.tsx
    main.tsx
    index.css
  supabase/
    setup.sql                    # Database tables, RLS policies, storage bucket, seed data
  .env.example
  package.json
  vite.config.js
  README.md
```

## 1) Configure Supabase (step by step)

1. Go to [https://supabase.com](https://supabase.com) and create a free account (or sign in).
2. Click **New project**.
3. Choose your organization, give the project a name (e.g. `neamet-boutique`), set a strong database password, and pick a region close to you. Click **Create new project**.
4. Wait for the project to finish provisioning.
5. In the left sidebar, go to **Project Settings** (gear icon) > **API**.
   - Copy the **Project URL** (looks like `https://xxxx.supabase.co`).
   - Copy the **anon public** key (under Project API keys).  
   ⚠️ **Never use the `service_role` key in the website/frontend.**
6. In the left sidebar, go to **SQL Editor** > click **New query**.
7. Open the file `supabase/setup.sql` from this project, copy its entire contents, paste into the SQL Editor, and click **Run**.
   - This creates the tables (`categories`, `products`, `settings`, `admin_users`), enables Row Level Security (RLS), creates secure policies, creates the `product-images` storage bucket, and inserts default categories/settings.
8. Go to **Authentication** > **Providers** > **Email** and make sure Email is enabled.
   - For a simple owner-only admin, you can disable "Confirm email" (Authentication > Providers > Email > toggle off "Confirm email") so the admin can log in immediately. (Optional but convenient.)
9. Go to **Storage** and confirm a bucket named `product-images` exists (the SQL creates it). It should be public for reading images.

## 2) Create the Admin Account (step by step)

1. In Supabase, go to **Authentication** > **Users**.
2. Click **Add user** > **Create new user**.
3. Enter the shop owner's email and a strong password. Click **Create user**.
4. After the user is created, click the user row and copy the **User UID** (UUID).
5. Go to **SQL Editor** > **New query** and run this (replace with the real UUID):

```sql
insert into public.admin_users (user_id)
values ('PASTE-THE-USER-UUID-HERE');
```

6. That user is now an administrator. They can log in at `/admin/login` on the website.
7. To add another admin later, repeat steps 2–5 for the new person.

**Security notes:**
- Admin passwords are stored securely by Supabase Auth (never in this source code).
- Only users listed in `admin_users` can create/update/delete products, upload images, or change settings.
- Customers can only read published products.

## 3) Connect to GitHub (step by step)

1. Create a GitHub account at [https://github.com](https://github.com) if needed.
2. On GitHub, click **+** (top right) > **New repository**.
3. Name it (for example `neamet-boutique`). Keep it **Public** (recommended for free GitHub Pages) or Private if your plan supports Pages. Do **not** add a README/license from GitHub (this project already has them). Click **Create repository**.
4. Upload the project files to the repository (see the “Files to upload to GitHub” section below). You can use GitHub web upload, GitHub Desktop, or Git.
5. Make sure the default branch is `main`.

## 4) Publish the Website using GitHub Pages (step by step)

1. In your GitHub repository, go to **Settings** > **Secrets and variables** > **Actions**.
2. Click **New repository secret** and add these secrets:

   - `VITE_SUPABASE_URL` = your Supabase Project URL (e.g. `https://xxxx.supabase.co`)
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon public key
   - `VITE_BASE` = your repo name with slashes, e.g. `/neamet-boutique/`  
     (If you are deploying to a user site like `username.github.io`, use `/`)

3. Go to **Settings** > **Pages**.
4. Under **Build and deployment**, set **Source** to **GitHub Actions**.
5. Go to the **Actions** tab. You should see the workflows after a push.
   - **Build Website** (`build.yml`) builds the site on every push and uploads the finished `dist` folder as a downloadable artifact.
   - **Deploy to GitHub Pages** (`deploy.yml`) deploys the site to GitHub Pages (on `main`).
6. Wait for a green checkmark.

## 5) How to Find the Public Website URL

1. After the GitHub Pages deploy workflow succeeds, go to **Settings** > **Pages**.
2. You will see: **"Your site is live at..."** with the URL.
3. The URL is usually:
   - `https://YOUR-USERNAME.github.io/YOUR-REPO/` (project site)
4. You can also find it in the **Actions** deploy job output.

**Important:** This project uses `HashRouter`, so page links like `#/shop` and `#/product/...` work correctly on GitHub Pages.

## 6) How to Add and Manage Products from a Mobile Phone

1. Open your website URL on your phone browser (Chrome/Safari).
2. Go to the admin page: `https://YOUR-SITE-URL/#/admin/login`
3. Sign in with the admin email and password you created in Supabase.
4. From the dashboard you can:
   - Tap **Add Product** to create a new product.
   - Enter name (English + Dari), price (AFN), description, category, sizes, colors, and stock.
   - Upload product photos directly from your phone (tap "Add Photos" and choose from gallery/camera). Multiple photos supported.
   - See upload progress, replace/delete photos, and set the main photo.
   - Turn on **Published** to make it visible in the shop.
   - Turn on **Featured** to show it in the Featured section.
   - Turn on **New Arrivals** to show it in New Arrivals.
   - Tap **Save**.
5. To edit a product: open **Products** > tap the pencil icon > change details/photos > **Save**.
6. To delete a product: tap the trash icon and confirm.
7. To change shop info (WhatsApp number, phone, address, hero image, etc.): open **Settings**, update fields, and tap **Save Settings**.
8. Changes are saved in Supabase and appear on the website after refresh.

## GitHub Actions Build (No Local Node.js Needed)

This project includes `.github/workflows/build.yml` which:

- Runs automatically on every push (and can also be run manually)
- Uses **Node.js 20** (meets the Node.js 18+ requirement)
- Installs dependencies automatically
- Runs the production build command from `package.json` (`npm run build`)
- Uploads the finished `dist` production build as a downloadable GitHub Actions artifact named **`neamet-website-dist`**

### How to download the finished website build

1. Open your GitHub repository.
2. Click the **Actions** tab.
3. Click the latest **Build Website** workflow run (green checkmark = completed successfully).
4. Scroll down to the **Artifacts** section.
5. Click **`neamet-website-dist`** to download a ZIP of the finished production website (`dist` folder contents).

> Note: I cannot claim the GitHub Actions build is successful until it actually runs and completes successfully on GitHub.

## Local Development (optional, on a computer)

1. Install Node.js 18+ (LTS recommended).
2. Copy `.env.example` to `.env` and fill in your Supabase values.
3. Install and run:

```bash
npm install
npm run dev
```

## Production Build

```bash
npm install
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Yes (for live data) | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes (for live data) | Your Supabase anon/public key |
| `VITE_BASE` | For GitHub Pages project sites | Base path, e.g. `/neamet-boutique/` |

> If Supabase variables are missing, the website still builds and runs and shows sample products. The admin dashboard will ask you to configure Supabase.

## Supabase Notes / Security

- The frontend uses only the **anon public** key.
- **Row Level Security (RLS)** is enabled on all tables.
- Public visitors can read only published products, categories, and settings.
- Only authenticated users listed in `admin_users` can write data or upload images.
- Admin accounts are created in Supabase Auth (not in code).

## Troubleshooting

- **Build fails in GitHub Actions:** open the failed run logs in the Actions tab and check the first error. The workflow runs `npm install` and `npm run build` automatically.
- **Blank page on GitHub Pages:** make sure `VITE_BASE` secret matches your repo name (e.g. `/your-repo/`) and GitHub Pages source is set to "GitHub Actions".
- **Admin can't log in:** confirm the user exists in Supabase Authentication and their UUID is in the `admin_users` table.
- **"Permission denied" on save/upload:** re-run `supabase/setup.sql` and make sure the logged-in user is in `admin_users`.
- **Images not uploading:** confirm the `product-images` storage bucket exists and storage policies were created by the SQL.
- **Products not showing:** make sure products are marked as **Published** in the admin.

## License

This project is provided for the Neamet Women's Boutique.
