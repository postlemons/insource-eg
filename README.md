# Insource EG

Insource EG is a bilingual English and Arabic business website built with Express, TypeScript, EJS, Tailwind CSS, and MongoDB. It includes public marketing pages, service and blog catalogs, a contact workflow, analytics, and a protected management console.

## Features

- English and Arabic pages with locale-aware routing
- Responsive content for services, pricing, company information, and contact requests
- Blog listing and bilingual article pages
- MongoDB-backed content overrides and blog management
- Contact lead inbox with status tracking and webhook support
- Optional Google Sheets lead synchronization
- Analytics dashboard with visit, engagement, and traffic data
- Protected `/analytics/manage` administration console
- SEO metadata, sitemap, robots.txt, OpenGraph routes, and static asset caching
- Security headers, CSP nonce generation, rate limiting, CSRF protection, and session management

## Technology Stack

- Node.js
- TypeScript
- Express 5
- EJS templates
- Tailwind CSS and daisyUI
- MongoDB
- mongodb-memory-server for test support

## Requirements

- Node.js 20 or newer
- npm
- MongoDB 7 or a compatible MongoDB-compatible connection

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file:

   ```bash
   cp .env.example .env
   ```

3. Configure `MONGODB_URI` and `MONGODB_DB_NAME` in `.env`. For a local MongoDB instance, the example values are:

   ```dotenv
   MONGODB_URI=mongodb://127.0.0.1:27017
   MONGODB_DB_NAME=insource
   ```

4. Start MongoDB.

5. Start the development server:

   ```bash
   npm run dev
   ```

The site will be available at `http://localhost:3000` by default.

## Environment Configuration

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | HTTP server port. Defaults to `3000`. |
| `HOST` | No | HTTP bind address. Defaults to `0.0.0.0`. |
| `NODE_ENV` | No | Set to `production` for production behavior and caching. |
| `ENABLE_LIVE_RELOAD` | No | Set to `1` during development to enable live reload. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `MONGODB_DB_NAME` | No | Database name. Defaults to `insource`. |
| `ADMIN_USERNAME` | No | Management console username. |
| `ADMIN_PASSWORD` | No | Management console password. Use a strong value in production. |
| `ADMIN_PASSWORD_HASH` | No | Optional scrypt password hash in `scrypt$<salt>$<hash>` format. |
| `SESSION_SECRET` | Recommended | Secret used to sign sessions. Use at least 32 characters or a generated hex value. |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | No | Google service account JSON, raw or base64 encoded. |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | No | Alternative Google service account email. |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | No | Alternative Google service account private key. |
| `MAINTENANCE_MODE` | No | Set to `1` or `true` to show the maintenance page. |

Copy `.env.example` for the complete template. Replace all development credentials and session values before deploying.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Watch Tailwind CSS and run the server with live reload in development. |
| `npm run dev:server` | Run only the TypeScript development server. |
| `npm run watch:css` | Watch and rebuild `public/css/style.css`. |
| `npm run build:css` | Compile and minify the Tailwind stylesheet. |
| `npm run build` | Build CSS and compile TypeScript to `dist/`. |
| `npm start` | Run the compiled production server from `dist/server.js`. |
| `npm run test:e2e` | Run the repository's end-to-end test suite. |

Before running the production server, build the project and set `NODE_ENV=production`:

```bash
npm run build
NODE_ENV=production npm start
```

## Public Routes

- `/` - English home page
- `/ar` - Arabic home page
- `/services` - English services hub
- `/services/:slug` - English service detail
- `/about` - About page
- `/pricing` - Pricing page
- `/contact` - Contact page
- `/blog` - Blog listing
- `/blog/:slug` - Blog article
- `/health` - Database-backed health check
- `/analytics/manage` - Protected analytics and management console

Arabic equivalents are available under `/ar`, for example `/ar/services`, `/ar/about`, and `/ar/blog`.

## Editing Content

Page content is stored in `src/content/` with English and Arabic values grouped in the same TypeScript files:

- `src/content/home.ts`
- `src/content/about.ts`
- `src/content/pricing.ts`
- `src/content/contact.ts`
- `src/content/services.ts`
- `src/content/blog.ts`
- `src/content/site.ts`

Additional guidance is available in [`src/content/README.md`](src/content/README.md).

Persistent overrides, blog posts, leads, settings, and analytics are stored in MongoDB. The management console at `/analytics/manage` provides a browser interface for supported CMS and operational tasks.

## Project Structure

```text
src/
  content/       Bilingual page and site content
  data/          UI dictionaries and SEO data
  db/            MongoDB setup, collections, and indexes
  middleware/    Authentication, cookies, and locale handling
  routes/        Public, blog, and administration routes
  services/      CMS, blog, lead, analytics, and integration logic
  utils/         Shared server utilities
views/
  pages/         Page templates
  partials/      Reusable EJS components
public/
  assets/        Static media and third-party assets
  css/           Generated and source-compatible stylesheets
  images/        Images and OpenGraph assets
  js/            Browser scripts
tests/
  e2e/           HTTP and browser end-to-end coverage
scripts/
  run-e2e-tests.ts
  verify-routes.ts
```

## Testing

Run the end-to-end suite with:

```bash
npm run test:e2e
```

The tests require the application and its required services to be available according to the test runner configuration.
