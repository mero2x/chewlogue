# CLAUDE.md — 丸 (Maru) Project Guide

> This file provides context for Claude Code sessions working on this project.
Always read PLANNING.md at the start of every new conversation, check TASKS.md before starting your work, mark completed tasks to TASKS.md immediately, and add newly discovered tasks to TASKS.md when found.

## Project Overview

丸 is a minimalist personal web app combining a **Tumblr-style blog** with a **Letterboxd-style movie/TV catalogue**. Built for a single user, hosted free on Vercel.

### Core Principles (Non-Negotiable)

1. **Zero runtime dependencies** — No React, Vue, or frameworks. Vanilla JS only.
2. **No build step** — No webpack, no transpilation. Edit → push → live.
3. **Free forever** — Vercel free tier, no databases, no paid services.
4. **Content as code** — All content lives in repo as Markdown/JSON files.

### Allowed External Libraries

| Library | Purpose | Max Size |
|---------|---------|----------|
| `marked.js` | Markdown parsing | ~7KB |
| `DOMPurify` | XSS sanitization | ~10KB |

**No other dependencies.** Total JS budget: <30KB minified.

---

## Tech Stack

- **HTML** — Semantic, accessible markup
- **CSS** — Vanilla CSS with custom properties (variables)
- **JavaScript** — ES6+ modules, no transpilation
- **Hosting** — Vercel (static + serverless functions if needed)
- **External API** — TMDB for movie posters (images only, no API key needed)

---

## File Structure

```
丸/
├── index.html                 # Blog home
├── post.html                  # Post detail template
├── catalogue.html             # Movie/TV grid
├── catalogue-stats.html       # Stats page
│
├── css/
│   ├── base.css               # Reset, variables, typography
│   ├── components.css         # Buttons, cards, inputs
│   ├── layout.css             # Grid, containers
│   ├── blog.css               # Blog-specific styles
│   ├── catalogue.css          # Catalogue-specific styles
│   └── utilities.css          # Helper classes
│
├── js/
│   ├── utils.js               # Shared utilities
│   ├── router.js              # Client-side routing (pushState)
│   ├── markdown.js            # Markdown parser wrapper
│   ├── lightbox.js            # Image lightbox component
│   ├── blog.js                # Blog logic
│   └── catalogue.js           # Catalogue logic
│
├── content/
│   └── posts/
│       ├── index.json         # Post manifest (list of all posts)
│       └── *.md               # Individual post files
│
├── data/
│   └── movies.json            # All movie/TV entries
│
├── assets/
│   ├── images/                # Blog images (organized by post)
│   ├── fonts/                 # Self-hosted fonts (optional)
│   └── icons/                 # Favicon, SVG icons
│
└── vercel.json                # Routing and caching config
```

---

## Design Tokens

Always use CSS custom properties. Key values:

```css
/* Colors */
--color-bg-primary: #0a0a0a;
--color-bg-secondary: #141414;
--color-text-primary: #f5f5f5;
--color-text-secondary: #a0a0a0;
--color-accent: #9b7bb8;
--color-border: #2a2a2a;

/* Typography */
--font-sans: 'Mulish', -apple-system, BlinkMacSystemFont, sans-serif;
--text-base: 1rem;

/* Spacing */
--space-4: 1rem;
--space-8: 2rem;

/* Effects */
--radius-md: 8px;
--transition-base: 250ms ease;
```

See `css/base.css` for full token list.

---

## Coding Conventions

### HTML

- Use semantic elements (`<article>`, `<nav>`, `<main>`, `<section>`)
- Always include `alt` attributes on images
- Use `loading="lazy"` for below-fold images
- Keep HTML minimal; prefer CSS/JS for interactivity

### CSS

- Mobile-first responsive design
- Use custom properties for all colors, spacing, typography
- No `!important` unless absolutely necessary
- Class naming: lowercase kebab-case (`.post-card`, `.nav-item`)
- Avoid deep nesting; prefer flat selectors

### JavaScript

- ES6 modules (`import`/`export`)
- No classes unless genuinely needed; prefer functions
- Use `const` by default, `let` when reassignment needed
- Async/await over raw Promises
- Use `dataset` attributes for DOM data binding
- Event delegation where practical

**Example pattern:**

```javascript
// js/blog.js
const BlogModule = {
  state: {
    posts: [],
    currentTag: null
  },
  
  async init() {
    this.state.posts = await this.fetchPosts();
    this.render();
    this.bindEvents();
  },
  
  async fetchPosts() {
    const res = await fetch('/content/posts/index.json');
    return res.json();
  },
  
  render() { /* ... */ },
  bindEvents() { /* ... */ }
};

export default BlogModule;
```

---

## Data Schemas

### Post Manifest (`content/posts/index.json`)

```json
{
  "posts": [
    {
      "slug": "tokyo-nights",
      "title": "Tokyo Nights",
      "date": "2024-01-15",
      "type": "photoset",
      "thumbnail": "/assets/images/tokyo-nights/thumb.jpg",
      "tags": ["travel", "photography"],
      "excerpt": "Walking through Shibuya..."
    }
  ]
}
```

### Post Frontmatter (Markdown files)

```yaml
---
slug: tokyo-nights
title: Tokyo Nights
date: 2024-01-15
type: photoset
thumbnail: /assets/images/tokyo-nights/thumb.jpg
images:
  - src: /assets/images/tokyo-nights/01.jpg
    alt: Shibuya crossing
    caption: Optional caption
tags: [travel, photography]
---
```

**Post types:** `photo`, `photoset`, `text`, `quote`

### Movie Entry (`data/movies.json`)

```json
{
  "entries": [
    {
      "id": "movie-550",
      "tmdbId": 550,
      "type": "movie",
      "title": "Fight Club",
      "year": 1999,
      "posterPath": "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
      "rating": 4.5,
      "watchedDate": "2024-01-10",
      "review": "Short review text...",
      "tags": ["thriller"]
    }
  ]
}
```

**TMDB poster URL format:** `https://image.tmdb.org/t/p/w342{posterPath}`

---

## Common Tasks

### Adding a New Page

1. Create HTML file at root (e.g., `about.html`)
2. Include shared CSS files in `<head>`
3. Include relevant JS modules before `</body>`
4. Add navigation link in all HTML files
5. Add rewrite rule in `vercel.json` if needed

### Creating a New Component

1. Add styles to appropriate CSS file (or create `css/component-name.css`)
2. Add JS logic to new module file if interactive
3. Keep components self-contained; avoid global state
4. Document usage with a comment at top of file

### Implementing a Feature

1. Check PRD section for requirements and acceptance criteria
2. Start with HTML structure (semantic, accessible)
3. Add CSS (mobile-first, use tokens)
4. Add JS interactivity last (progressive enhancement)
5. Test keyboard navigation and screen reader

---

## Performance Requirements

| Metric | Target |
|--------|--------|
| First Contentful Paint | <1.0s |
| Largest Contentful Paint | <2.0s |
| Total JS | <30KB |
| Total CSS | <20KB |
| Lighthouse Score | ≥95 |

### Performance Checklist

- [ ] Images use `loading="lazy"` below fold
- [ ] Images have appropriate `srcset` for responsive sizes
- [ ] No render-blocking scripts (use `defer`)
- [ ] CSS custom properties used (no hardcoded values)
- [ ] No unused CSS/JS shipped

---

## Accessibility Requirements

- Minimum color contrast: 4.5:1 (text), 3:1 (large text)
- All interactive elements keyboard accessible
- Visible focus indicators on all focusables
- Images have descriptive `alt` text
- Modals trap focus and close on Escape
- Respect `prefers-reduced-motion`
- Use semantic HTML and logical heading hierarchy

---

## Commands

```bash
# Local development
npx serve .                    # Serve locally on port 3000

# Deployment (automatic via Vercel)
git push origin main           # Auto-deploys to production

# Preview
# Create PR → Vercel generates preview URL
```

---

## DO's and DON'Ts

### DO

- ✅ Use semantic HTML elements
- ✅ Use CSS custom properties for all design tokens
- ✅ Keep JavaScript modular and minimal
- ✅ Test on mobile Safari and Chrome
- ✅ Add error handling for fetch requests
- ✅ Use Intersection Observer for lazy loading
- ✅ Sanitize any Markdown output with DOMPurify

### DON'T

- ❌ Add npm dependencies (exception: dev tools only)
- ❌ Use `innerHTML` with unsanitized content
- ❌ Use CSS frameworks (Tailwind, Bootstrap)
- ❌ Use JavaScript frameworks (React, Vue)
- ❌ Use build tools (webpack, Vite) for production
- ❌ Store sensitive data in client-side code
- ❌ Hardcode colors, spacing, or font sizes

---

## Error Handling Patterns

```javascript
// Fetching data
async function fetchPosts() {
  try {
    const res = await fetch('/content/posts/index.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('Failed to fetch posts:', err);
    showErrorState('Unable to load posts. Please refresh.');
    return [];
  }
}

// Image loading fallback
function handleImageError(img) {
  img.src = '/assets/images/placeholder.jpg';
  img.alt = 'Image unavailable';
}
```

---

## Current Phase: Phase 1 (Blog)

Focus areas for this phase:

1. Blog home gallery with masonry grid
2. Post detail view with URL routing
3. Lightbox for images
4. Tag filtering
5. Infinite scroll or pagination

**Do not work on:** Catalogue features, stats page, admin UI

---

## Reference

- **Full PRD:** See `maru-prd.md` in repo root
- **Design inspiration:** Tumblr, Letterboxd, VSCO, rauno.me
- **TMDB images:** `https://image.tmdb.org/t/p/{size}{path}`
  - Sizes: `w92`, `w154`, `w185`, `w342`, `w500`, `w780`, `original`

---

*Last updated: December 2024*
