# katapp

[![CI](https://github.com/DujoBenja/katapp/actions/workflows/ci.yml/badge.svg)](https://github.com/DujoBenja/katapp/actions/workflows/ci.yml)

A product catalogue for a small shop. Customers browse categories and products; the
owner manages everything from a password-protected admin page. It runs in production
at **[pivskatvrdja.hr](https://pivskatvrdja.hr)**.

![Catalogue home page: a search box above a grid of category cards](docs/screenshot.jpg)

The interface is in Croatian, the language of the shop's customers.

## Features

**For visitors**

- Home page with a grid of categories and a section of featured products.
- Search as you type across product names.
- Category pages that list subcategories and every product in the category and its
  subcategories.
- Product details in a dialog: large photo, description, and the price in euros in
  the Croatian format (`12,00 €`).

**For the shop owner** (`/admin`, behind email and password login)

- Add, edit and delete products, each with a photo.
- Organise products into categories and one level of subcategories, each with an
  optional image.
- Star products to feature them; the most recently starred one shows first.
- Find products by name or category.

Content changes are live as soon as they are saved. Only code changes need a deploy.

## How it works

```
Browser ──► nginx            static files (the React app)
   │
   └──────► Supabase         Postgres: products and categories
                             Auth:     admin login
                             Storage:  product and category images
```

There is no custom backend. The React app talks to Supabase directly with the
publishable key, and the database enforces the rules itself:

- **Access.** Row Level Security lets anyone read products and categories and lets
  only signed-in users write. The same rule guards the image bucket.
- **Category names** are unique among siblings rather than globally. A unique index
  over `(coalesce(parent_id, <zero uuid>), name)` also covers top-level categories,
  where a plain unique index would treat every `NULL` parent as distinct.
- **Deleting.** A category that still has subcategories cannot be deleted
  (`on delete restrict`), while deleting a category leaves its products uncategorised
  (`on delete set null`). The admin page turns the Postgres error codes into readable
  messages.
- **Featured order** is stable. `featured_at` records when a product was starred, and
  saving a featured product again keeps its place.

The full schema is in [`supabase/schema.sql`](supabase/schema.sql).

## Tech stack

- React 18, React Router 6, Vite 5
- Supabase: Postgres, Auth, Storage
- nginx for hosting
- ESLint, Node's built-in test runner, GitHub Actions

## Run it locally

You need Node.js 24 and a free [Supabase](https://supabase.com) project.

1. **Create the database.** In the Supabase dashboard open **SQL Editor → New query**,
   paste [`supabase/schema.sql`](supabase/schema.sql) and run it.
2. **Create the admin user.** Under **Authentication → Users**, add a user with an
   email and password. Then switch off **Allow new users to sign up** in the
   Authentication settings. The write policies trust every signed-in user, so
   sign-ups must stay closed.
3. **Add your keys.** Copy `.env.example` to `.env` and fill in the project URL and
   the publishable key from the project's API settings.
4. **Start the app.**

   ```bash
   npm install
   npm run dev
   ```

   Open <http://localhost:5173>, log in at `/login`, add a category, then add
   products.

The publishable key is meant to be public. Row Level Security is what protects the
data.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server on port 5173 |
| `npm run build` | Build static files into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run the unit tests |

## Project structure

```
src/
  main.jsx              entry point: router and auth provider
  App.jsx               layout (header, footer) and routes
  supabase.js           Supabase client
  auth.jsx              session context and the /admin route guard
  data.js               queries: products, categories, image upload
  catalog.js            pure rules: category tree, labels, featured order
  format.js             price formatting
  styles.css            all styling
  pages/                Home, CategoryPage, Login, Admin
  components/           CategoryCard, ProductCard, ProductModal, ProductForm,
                        CategoryManager
supabase/schema.sql     tables, constraints, access policies, image bucket
deploy.sh               build and upload to the server
deploy/                 nginx config template and one-time server setup script
docs/deployment.md      hosting guide
```

## Deployment

The build is a folder of static files, so any static host works. The live site runs
on nginx on a VPS: see [docs/deployment.md](docs/deployment.md).

## Licence

The code is released under the [MIT licence](LICENSE). The shop's name, logo, photos
and catalogue content are not covered by it.
