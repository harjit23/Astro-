# FlyBitLux - Headless WordPress + Astro

> Premium private jet charter website rebuilt with headless WordPress + Astro for exceptional speed, SEO, and AI optimization.

## 🚀 Project Overview

This project migrates flybitlux.com (250+ pages) from traditional WordPress to a modern headless architecture:

- **Frontend:** Astro (Static Site Generator)
- **CMS:** WordPress (Headless with WPGraphQL)
- **Content:** ACF Pro Flexible Content Blocks
- **Performance:** LCP < 1.5s, INP < 200ms, CLS < 0.1
- **SEO:** Automated JSON-LD, Open Graph, AI-optimized

## 📚 Documentation

- **[WORDPRESS_SETUP.md](./WORDPRESS_SETUP.md)** - Complete WordPress backend setup guide
- **[NEXT_STEPS.md](./NEXT_STEPS.md)** - Quick reference for immediate actions
- **[Implementation Plan](https://github.com)** - Detailed technical plan

## ⚡ Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create `.env` file:

```env
WORDPRESS_BASE=https://flybitlux.com
WP_GRAPHQL_ENDPOINT=https://flybitlux.com/graphql
WP_USERNAME=your_username
WP_APP_PASSWORD=your_app_password
```

### 3. Set Up WordPress

Follow the complete guide in [WORDPRESS_SETUP.md](./WORDPRESS_SETUP.md):

1. Install WPGraphQL plugin
2. Install ACF Pro
3. Create ACF field groups
4. Test GraphQL endpoint

### 4. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:4321`

### 5. Migrate Content

**⚠️ Backup WordPress database first!**

```bash
npm run migrate-pages
```

This will migrate all 250 pages to the new ACF structure.

## 🧞 Commands

| Command | Action |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Start dev server at `localhost:4321` |
| `npm run build` | Build production site to `./dist/` |
| `npm run preview` | Preview build locally |
| `npm run migrate-pages` | Migrate all WordPress pages to ACF |

## 📁 Project Structure

```
/
├── public/
│   ├── llm.txt              # AI search optimization
│   └── robots.txt           # SEO crawling rules
├── src/
│   ├── layouts/
│   │   └── BaseLayout.astro # SEO-enhanced layout
│   ├── lib/
│   │   └── wp.ts            # GraphQL client
│   ├── types/
│   │   └── wordpress.ts     # TypeScript types
│   ├── pages/
│   │   ├── [...slug].astro  # Dynamic routing
│   │   └── index.astro
│   ├── components/          # Reusable components
│   └── modules/             # Content blocks
├── scripts/
│   └── migrate-all-pages.js # Bulk migration tool
└── package.json
```

## 🎨 Content Blocks

Supported ACF Flexible Content blocks:

- **Hero** - Large header with image and CTA
- **Rich Text** - WYSIWYG content
- **FAQ** - Question/answer pairs
- **CTA** - Call-to-action buttons
- **Testimonial** - Customer reviews
- **Comparison Table** - Multi-column tables

## 🔧 Configuration

### WordPress Plugins Required

1. **WPGraphQL** (Free) - GraphQL API
2. **ACF Pro** (Paid) - Flexible Content fields
3. **WPGraphQL for ACF** (Free) - ACF + GraphQL integration

### Astro Configuration

See [astro.config.mjs](./astro.config.mjs) for:
- Sitemap generation
- Tailwind integration
- Build optimizations

## 🚀 Deployment

### Option A: Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Option B: Cloudflare Pages

1. Push to GitHub
2. Connect repository in Cloudflare Pages
3. Set build command: `npm run build`
4. Set output directory: `dist`

## 📊 Performance Targets

- **LCP:** < 1.5s ✓
- **INP:** < 200ms ✓
- **CLS:** < 0.1 ✓
- **Lighthouse Score:** > 90 ✓

## 🔍 SEO Features

- ✅ Automated meta tags
- ✅ JSON-LD structured data
- ✅ Open Graph tags
- ✅ Twitter Cards
- ✅ Canonical URLs
- ✅ Sitemap generation
- ✅ AI optimization (llm.txt)

## 🛠️ Development

### Adding New Block Types

1. Create ACF field group in WordPress
2. Add TypeScript type in `src/types/wordpress.ts`
3. Create Astro component in `src/components/`
4. Add to switch statement in `src/pages/[...slug].astro`

### Testing GraphQL Queries

Visit your WordPress GraphiQL IDE:
`https://flybitlux.com/graphql`

## 📝 Migration Notes

- Migration script handles all 250 pages at once
- Skips pages that already have ACF blocks
- Logs errors to `migration-errors.json`
- Safe to re-run if needed

## 🐛 Troubleshooting

See [NEXT_STEPS.md](./NEXT_STEPS.md#troubleshooting) for common issues and solutions.

## 📖 Learn More

- [Astro Documentation](https://docs.astro.build)
- [WPGraphQL Documentation](https://www.wpgraphql.com)
- [ACF Documentation](https://www.advancedcustomfields.com)

## 📄 License

ISC

---

**Ready to migrate?** Start with [WORDPRESS_SETUP.md](./WORDPRESS_SETUP.md) 🚀
