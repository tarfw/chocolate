# 🍫 Entice Chocolates - Ecommerce Site

A modern chocolate ecommerce website built with Astro and Turso cloud database.

## 🚀 Project Structure

This project uses Astro framework with direct Turso database integration (no ORM).

```text
/
├── public/
├── src/
│   ├── lib/
│   │   └── turso.ts          # Direct Turso database client
│   ├── pages/
│   │   ├── api/
│   │   │   └── products.ts   # Products API endpoint
│   │   ├── index.astro       # Homepage with featured products
│   │   └── products.astro    # Products listing page
│   └── components/           # Reusable components
└── package.json
```

## 🗄️ Database

This project uses **Turso cloud database** directly without any ORM. The database connection is handled through `@libsql/client` for optimal performance.

### Database Configuration

1. Set up your environment variables in `.env`:
```env
TURSO_DATABASE_URL=your-turso-database-url
TURSO_AUTH_TOKEN=your-turso-auth-token
```

2. The project expects a `products` table with the following fields:
   - `id` - Product ID
   - `image` - Product image URL
   - `medias` - Array of media files
   - `type` - Product type (physical)
   - `options` - Product options
   - `modifiers` - Product modifiers
   - `metafields` - Object with metadata
   - `pos` - Position for ordering
   - `website` - Website flag
   - `seo` - SEO object (slug, title, keywords)
   - `createdat` - Creation timestamp
   - `updatedat` - Update timestamp
   - `publishat` - Publish timestamp
   - `publish` - Publish status (draft/published)
   - `relproducts` - Related products
   - `sellproducts` - Selling products

## 🧞 Commands

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |

## 🔧 Recent Changes

- ✅ Removed Drizzle ORM and all related dependencies
- ✅ Removed local database setup
- ✅ Implemented direct Turso client integration
- ✅ Updated all pages to use new database client
- ✅ Cleaned up package.json and removed unused scripts
- ✅ Simplified configuration files

## 📱 Features

- Modern chocolate ecommerce design
- Direct Turso cloud database integration
- Product listing and display
- Responsive design
- API endpoints for products
- SEO-friendly structure
