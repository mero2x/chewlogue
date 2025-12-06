# 丸 (Maru)

A minimalist personal web application combining a **Tumblr-style blog** with a **Letterboxd-style movie/TV catalogue**. Built with vanilla HTML, CSS, and JavaScript—zero runtime dependencies, no build step, hosted free on Vercel.

## Features

- 📸 **Visual-first blog** — Photo posts, photosets, text, and quotes
- 🎬 **Movie & TV catalogue** — Track what you've watched with ratings and reviews
- ⚡ **Lightning fast** — Vanilla JS, no frameworks, minimal bundle size
- 🎨 **Beautiful design** — Dark theme, masonry grid, smooth animations
- 📱 **Fully responsive** — Works beautifully on all devices
- ♿ **Accessible** — WCAG compliant, keyboard navigation, screen reader support

## Tech Stack

- **HTML5** — Semantic markup
- **CSS3** — Custom properties, no preprocessors
- **JavaScript (ES6+)** — Vanilla modules, no transpilation
- **Hosting** — Vercel (free tier)
- **Content** — Markdown files + JSON (version controlled)

## Local Setup

### Prerequisites

- Node.js v18+ (for local development server)
- Git

### Installation

1. Clone the repository:
```bash
git clone https://github.com/mero2x/chewlogue.git
cd chewlogue
```

2. Start a local development server:
```bash
npx serve .
```

3. Open your browser to `http://localhost:3000`

## Content Management

See **[CONTENT_GUIDE.md](./CONTENT_GUIDE.md)** for detailed instructions on adding blog posts and movie entries.

### Quick Start

**Adding a Blog Post:**
1. Create Markdown file in `content/posts/`
2. Add images to `assets/images/{post-slug}/`
3. Update `content/posts/index.json`
4. Commit and push

**Adding a Movie Entry:**
1. Find TMDB ID at [themoviedb.org](https://themoviedb.org)
2. Add entry to `data/movies.json`
3. Commit and push

For detailed guides, see:
- **[CONTENT_GUIDE.md](./CONTENT_GUIDE.md)** - Complete content management guide
- **[IMAGE_OPTIMIZATION.md](./IMAGE_OPTIMIZATION.md)** - Image optimization guide
- **[DATA_MIGRATION.md](./DATA_MIGRATION.md)** - Data import and migration guide

## Project Structure

```
丸/
├── index.html                 # Blog home
├── post.html                  # Post detail template
├── catalogue.html             # Movie/TV grid
│
├── css/                       # Stylesheets
│   ├── base.css               # Reset, variables, typography
│   ├── components.css         # Buttons, cards, inputs
│   ├── layout.css             # Grid, containers
│   ├── blog.css               # Blog-specific styles
│   └── catalogue.css          # Catalogue-specific styles
│
├── js/                        # JavaScript modules
│   ├── utils.js               # Shared utilities
│   ├── router.js              # Client-side routing
│   ├── markdown.js            # Markdown parser wrapper
│   ├── lightbox.js            # Image lightbox component
│   ├── blog.js                # Blog logic
│   └── catalogue.js           # Catalogue logic
│
├── content/
│   └── posts/                 # Blog content
│       ├── index.json         # Post manifest
│       └── *.md               # Individual posts
│
├── data/
│   └── movies.json            # Movie/TV entries
│
└── assets/
    ├── images/                # Blog images
    └── icons/                 # Favicon, SVG icons
```

## Deployment

This project is configured for automatic deployment on Vercel:

1. Push to `main` branch → Auto-deploys to production
2. Create a PR → Gets a preview URL
3. No build step required — static files served directly

## Performance Targets

- First Contentful Paint: <1.0s
- Largest Contentful Paint: <2.0s
- Total JS: <30KB
- Total CSS: <20KB
- Lighthouse Score: ≥95

## Browser Support

- Chrome/Edge 88+
- Firefox 85+
- Safari 14+
- No IE11 support

## Documentation

- **[CLAUDE.md](./CLAUDE.md)** — Development guide for AI assistants
- **[PLANNING.md](./PLANNING.md)** — Architecture and technical decisions
- **[TASKS.md](./TASKS.md)** — Task checklist and progress tracker
- **[CONTENT_GUIDE.md](./CONTENT_GUIDE.md)** — Content management guide
- **[IMAGE_OPTIMIZATION.md](./IMAGE_OPTIMIZATION.md)** — Image optimization guide
- **[DATA_MIGRATION.md](./DATA_MIGRATION.md)** — Data import and migration guide
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** — Deployment checklist and guide
- **[PROGRESS.md](./PROGRESS.md)** — Project progress summary

## License

MIT

---

Built with ❤️ using vanilla web technologies.

