# 丸 (Maru) — Product Requirements Document

> **Version:** 1.0  
> **Last Updated:** December 2024  
> **Status:** Draft

---

## 1. Executive Summary

### 1.1 Product Vision

丸 is a minimalist personal web application combining a Tumblr-style microblog with a Letterboxd-style movie/TV catalogue. Built for a single user, it prioritizes simplicity, speed, and zero operational cost while maintaining a polished, editorial aesthetic.

### 1.2 Core Principles

| Principle | Implication |
|-----------|-------------|
| **Zero Runtime Dependencies** | No React, Vue, or framework overhead. Vanilla JS only. |
| **No Build Step** | Edit files → push → live. No webpack, no transpilation. |
| **Free Forever** | Vercel free tier, no databases, no paid services. |
| **Content as Code** | All content lives in the repo as Markdown/JSON files. |
| **Progressive Enhancement** | Works without JS for core content; JS enhances experience. |

### 1.3 Success Metrics

- **Performance:** Lighthouse score ≥95 on all metrics
- **Load Time:** First Contentful Paint <1s on 3G
- **Bundle Size:** Total JS <50KB uncompressed
- **Availability:** 99.9% uptime (Vercel SLA)

---

## 2. User Personas & Stories

### 2.1 Primary Persona: Site Owner (You)

**Goals:**
- Publish photo posts and written content quickly
- Log movies/TV watched with ratings and short reviews
- Maintain a personal archive that's fully under your control
- Avoid ongoing maintenance or costs

### 2.2 Secondary Persona: Visitor

**Goals:**
- Browse visual content in a clean, distraction-free interface
- View movie/TV ratings and reviews
- Navigate content by tags, date, or type

### 2.3 User Stories

#### Blog (Phase 1)

| ID | Story | Priority |
|----|-------|----------|
| B-01 | As a visitor, I can view a grid of blog posts so I can browse content visually | P0 |
| B-02 | As a visitor, I can click a post to view its full content in an expanded view | P0 |
| B-03 | As a visitor, I can view images in a lightbox with navigation | P0 |
| B-04 | As a visitor, I can filter posts by tag | P1 |
| B-05 | As a visitor, I can load more posts via infinite scroll or pagination | P1 |
| B-06 | As an owner, I can add posts by creating Markdown files | P0 |
| B-07 | As a visitor, I can share a direct link to a specific post | P0 |

#### Catalogue (Phase 2)

| ID | Story | Priority |
|----|-------|----------|
| C-01 | As a visitor, I can view a grid of movie/TV posters | P0 |
| C-02 | As a visitor, I can click a poster to see rating and review | P0 |
| C-03 | As a visitor, I can toggle between movies and TV shows | P1 |
| C-04 | As a visitor, I can sort by date watched or rating | P1 |
| C-05 | As a visitor, I can view aggregate stats (genres, years, etc.) | P2 |
| C-06 | As an owner, I can add entries by editing a JSON file | P0 |

---

## 3. Information Architecture

### 3.1 Site Map

```
丸/
├── / (Blog Home)
│   ├── /?tag=photography (Filtered view)
│   └── /post/{slug} (Individual post)
├── /catalogue
│   ├── /catalogue?type=movie
│   ├── /catalogue?type=tv
│   └── /catalogue/{id} (Detail view - modal or panel)
└── /about (Optional - Phase 3)
```

### 3.2 Navigation Structure

```
┌─────────────────────────────────────────────┐
│  丸                          Blog | Catalogue │
└─────────────────────────────────────────────┘
```

- Logo (丸) links to blog home
- Two primary nav items; active state indicated
- Mobile: Hamburger menu or simplified header

---

## 4. Feature Specifications

### 4.1 Blog System

#### 4.1.1 Post Types

| Type | Thumbnail Display | Expanded Display |
|------|-------------------|------------------|
| **photo** | Single image, cropped to grid | Full image + caption |
| **photoset** | First image or grid preview | Gallery with navigation |
| **text** | Title + excerpt on muted bg | Full Markdown rendered |
| **quote** | Styled quote snippet | Full quote + attribution |

#### 4.1.2 Post Gallery (Home)

**Layout:**
- Responsive masonry grid (CSS Grid + JS height calculation)
- Column count: 4 (desktop) → 3 (tablet) → 2 (mobile) → 1 (narrow mobile)
- Gap: 16px
- Lazy loading for images below fold

**Interactions:**
- Hover: Subtle scale (1.02) + shadow elevation
- Click: Opens post detail view

**Loading States:**
- Skeleton placeholders while loading
- Blur-up technique for images (tiny base64 placeholder → full image)

**Infinite Scroll / Pagination:**
- Load 12 posts initially
- Intersection Observer triggers next batch
- "Load More" button as fallback / alternative

#### 4.1.3 Post Detail View

**Options (choose one):**

| Approach | Pros | Cons |
|----------|------|------|
| **Modal Overlay** | No page reload, feels app-like | URL doesn't change without history API |
| **Dedicated Page** | Native back button, shareable URL | Page reload, slower |
| **Hybrid** | Best of both with pushState | More complex |

**Recommended:** Hybrid approach using `history.pushState()` to update URL while showing modal.

**Content Rendering:**
- Markdown parsed client-side using lightweight parser (see 5.3)
- Code blocks syntax highlighted (optional, Phase 3)
- Images render in content flow

**Lightbox:**
- Triggered by clicking any image in post
- Keyboard navigation (←/→/Esc)
- Swipe on mobile
- Shows image counter (3/7)
- Preloads adjacent images

#### 4.1.4 Tag System

**Display:**
- Tags shown on post cards (max 3 visible)
- Full tag list in post detail view
- Tag cloud or list in sidebar/footer (optional)

**Filtering:**
- URL param: `/?tag=photography`
- Multiple tags: `/?tag=photography,travel` (AND logic)
- Active filter shown with clear button

---

### 4.2 Catalogue System

#### 4.2.1 Data Display

**Grid Layout:**
- Poster aspect ratio: 2:3 (standard movie poster)
- Columns: 6 (desktop) → 4 (tablet) → 3 (mobile)
- Gap: 12px
- Hover: Show title + rating overlay

**Poster Loading:**
- TMDB image URL with appropriate size parameter
- Fallback placeholder for missing posters
- Lazy loading with Intersection Observer

#### 4.2.2 Detail Panel

**Trigger:** Click poster

**Display Options:**

| Approach | Description |
|----------|-------------|
| **Side Panel** | Slides in from right, grid shrinks |
| **Modal** | Centered overlay |
| **Inline Expand** | Row expands below clicked item |

**Recommended:** Side panel (feels more catalogue-like, maintains context)

**Content:**
- Poster (larger)
- Title + year
- Your rating (★ display, e.g., ★★★★☆)
- Watch date
- Your review (Markdown supported)
- External links: TMDB, Letterboxd, JustWatch (optional)

#### 4.2.3 Filtering & Sorting

**Type Toggle:**
- Movies | TV Shows | All
- Displayed as segmented control or tabs

**Sort Options:**
- Date Watched (newest first) — default
- Date Watched (oldest first)
- Rating (high to low)
- Rating (low to high)
- Title (A-Z)
- Release Year

**Implementation:** Client-side sorting/filtering (dataset small enough)

#### 4.2.4 Statistics Page (Phase 2b)

**Metrics to Display:**
- Total watched (movies / TV)
- Average rating
- Ratings distribution (bar chart)
- Genres breakdown (pie/bar)
- Release decades (histogram)
- Watch timeline (activity heatmap like GitHub)
- Countries of origin (optional)

**Implementation:** Vanilla JS, CSS-based charts or lightweight library (<10KB)

---

## 5. Technical Architecture

### 5.1 File Structure

```
丸/
├── index.html                 # Blog home
├── post.html                  # Post detail template
├── catalogue.html             # Movie/TV grid
├── catalogue-stats.html       # Stats page (Phase 2b)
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
│   ├── router.js              # Simple client-side routing
│   ├── markdown.js            # MD parser or wrapper
│   ├── lightbox.js            # Image lightbox component
│   ├── blog.js                # Blog logic
│   └── catalogue.js           # Catalogue logic
│
├── content/
│   └── posts/
│       ├── index.json         # Post manifest
│       ├── 2024-01-15-tokyo-nights.md
│       └── 2024-02-20-on-film.md
│
├── data/
│   └── movies.json            # All catalogue entries
│
├── assets/
│   ├── images/                # Blog images
│   ├── fonts/                 # Self-hosted fonts (optional)
│   └── icons/                 # Favicon, SVG icons
│
└── api/                       # Vercel serverless (if needed)
    └── .gitkeep
```

### 5.2 Data Schemas

#### 5.2.1 Post Manifest (`content/posts/index.json`)

```json
{
  "posts": [
    {
      "slug": "tokyo-nights",
      "title": "Tokyo Nights",
      "date": "2024-01-15",
      "type": "photoset",
      "thumbnail": "/assets/images/tokyo-nights/thumb.jpg",
      "tags": ["travel", "photography", "japan"],
      "excerpt": "Walking through Shibuya at 2am..."
    }
  ],
  "tags": ["travel", "photography", "japan", "film", "personal"]
}
```

#### 5.2.2 Post Markdown Frontmatter

```yaml
---
slug: tokyo-nights
title: Tokyo Nights
date: 2024-01-15
type: photoset
thumbnail: /assets/images/tokyo-nights/thumb.jpg
images:
  - src: /assets/images/tokyo-nights/01.jpg
    alt: Shibuya crossing at night
    caption: The famous scramble, nearly empty
  - src: /assets/images/tokyo-nights/02.jpg
    alt: Neon signs in Shinjuku
tags:
  - travel
  - photography
  - japan
---

Walking through Shibuya at 2am, the city takes on a different character...
```

#### 5.2.3 Movie Entry (`data/movies.json`)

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
      "rewatched": false,
      "review": "The twist still hits. Fincher at his most stylish.",
      "tags": ["thriller", "cult-classic"],
      "letterboxdUrl": "https://letterboxd.com/film/fight-club/"
    }
  ],
  "meta": {
    "lastUpdated": "2024-12-01",
    "totalMovies": 142,
    "totalTV": 38
  }
}
```

### 5.3 Third-Party Dependencies

| Dependency | Purpose | Size | Alternative |
|------------|---------|------|-------------|
| **marked.js** | Markdown parsing | ~7KB min | Custom minimal parser |
| **DOMPurify** | XSS sanitization | ~10KB min | None (required for security) |
| **None else** | — | — | — |

**Total JS footprint target:** <30KB minified

### 5.4 External APIs

#### TMDB API

**Usage:**
- Fetch poster images
- (Optional) Search for movies when adding entries

**Endpoints:**
```
Image Base URL: https://image.tmdb.org/t/p/
Poster Sizes: w92, w154, w185, w342, w500, w780, original

Example: https://image.tmdb.org/t/p/w342/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg
```

**Rate Limits:** 40 requests/10 seconds (not a concern for static site)

**API Key Handling:**
- For image URLs: No API key needed (public image paths)
- For search/metadata: Use Vercel serverless function to hide key

---

## 6. Design Specifications

### 6.1 Design Tokens

```css
:root {
  /* Colors */
  --color-bg-primary: #0a0a0a;
  --color-bg-secondary: #141414;
  --color-bg-tertiary: #1a1a1a;
  --color-bg-elevated: #1f1f1f;
  
  --color-text-primary: #f5f5f5;
  --color-text-secondary: #a0a0a0;
  --color-text-tertiary: #666666;
  
  --color-accent: #9b7bb8;
  --color-accent-hover: #b08fd0;
  --color-accent-dim: #6b5b7b;
  
  --color-border: #2a2a2a;
  --color-border-light: #3a3a3a;
  
  /* Typography */
  --font-sans: 'Mulish', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
  
  --text-xs: 0.75rem;    /* 12px */
  --text-sm: 0.875rem;   /* 14px */
  --text-base: 1rem;     /* 16px */
  --text-lg: 1.125rem;   /* 18px */
  --text-xl: 1.25rem;    /* 20px */
  --text-2xl: 1.5rem;    /* 24px */
  --text-3xl: 2rem;      /* 32px */
  
  --leading-tight: 1.25;
  --leading-normal: 1.5;
  --leading-relaxed: 1.75;
  
  /* Spacing */
  --space-1: 0.25rem;    /* 4px */
  --space-2: 0.5rem;     /* 8px */
  --space-3: 0.75rem;    /* 12px */
  --space-4: 1rem;       /* 16px */
  --space-6: 1.5rem;     /* 24px */
  --space-8: 2rem;       /* 32px */
  --space-12: 3rem;      /* 48px */
  --space-16: 4rem;      /* 64px */
  
  /* Layout */
  --max-width-content: 1200px;
  --max-width-text: 680px;
  
  /* Effects */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.3);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.4);
  --shadow-lg: 0 8px 24px rgba(0,0,0,0.5);
  
  --transition-fast: 150ms ease;
  --transition-base: 250ms ease;
  --transition-slow: 400ms ease;
  
  /* Z-index scale */
  --z-base: 0;
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-overlay: 300;
  --z-modal: 400;
  --z-toast: 500;
}
```

### 6.2 Component Specifications

#### Navigation Bar

```
Height: 64px
Background: var(--color-bg-primary) with subtle border-bottom
Logo: 丸 in accent color, text-2xl
Nav items: text-sm, uppercase tracking, hover underline animation
Mobile: Collapse to hamburger at 640px
```

#### Post Card

```
Border-radius: var(--radius-md)
Background: var(--color-bg-secondary)
Hover: transform scale(1.02), shadow-md
Transition: var(--transition-base)
Image: object-fit cover, lazy loaded
Overlay (on hover): gradient from bottom, shows title + date
```

#### Lightbox

```
Background: rgba(0,0,0,0.95)
Image: max 90vw × 90vh, object-fit contain
Controls: Semi-transparent, appear on hover/tap
Close button: Top-right, × icon
Navigation: Chevron icons, left/right edges
Counter: Bottom center, text-sm, text-secondary
```

#### Movie Poster Card

```
Aspect ratio: 2:3 (poster standard)
Border-radius: var(--radius-sm)
Hover overlay: Title + rating stars
Rating display: ★ filled, ☆ empty, accent color
```

### 6.3 Responsive Breakpoints

```css
/* Mobile first */
--bp-sm: 640px;   /* Large phones */
--bp-md: 768px;   /* Tablets */
--bp-lg: 1024px;  /* Small laptops */
--bp-xl: 1280px;  /* Desktops */
```

---

## 7. Performance Requirements

### 7.1 Performance Budget

| Metric | Target | Maximum |
|--------|--------|---------|
| **First Contentful Paint** | <1.0s | 1.5s |
| **Largest Contentful Paint** | <2.0s | 2.5s |
| **Time to Interactive** | <2.0s | 3.0s |
| **Cumulative Layout Shift** | <0.05 | 0.1 |
| **Total Page Weight** | <500KB | 800KB |
| **JavaScript** | <30KB | 50KB |
| **CSS** | <20KB | 30KB |

### 7.2 Optimization Strategies

**Images:**
- Serve responsive sizes via srcset
- Use WebP with JPEG fallback
- Lazy load below-fold images
- Blur-up placeholder technique

**JavaScript:**
- No bundler = no tree-shaking, so write modular code
- Defer non-critical scripts
- Use Intersection Observer over scroll events

**CSS:**
- Critical CSS inlined in `<head>`
- Non-critical loaded async
- Minimize specificity, use CSS custom properties

**Caching:**
- Immutable assets with hash filenames (manual)
- Vercel edge caching for static files

---

## 8. Accessibility Requirements

### 8.1 WCAG 2.1 AA Compliance

| Requirement | Implementation |
|-------------|----------------|
| **Color Contrast** | Minimum 4.5:1 for text, 3:1 for large text |
| **Keyboard Navigation** | All interactive elements focusable and operable |
| **Focus Indicators** | Visible focus ring on all interactive elements |
| **Alt Text** | All images have descriptive alt attributes |
| **ARIA Labels** | Icon-only buttons labeled appropriately |
| **Reduced Motion** | Respect `prefers-reduced-motion` |
| **Screen Reader** | Semantic HTML, logical heading hierarchy |

### 8.2 Specific Implementations

**Lightbox:**
- Focus trap when open
- Announce image changes to screen readers
- Escape key closes
- Return focus to trigger element on close

**Modal/Panel:**
- `role="dialog"` and `aria-modal="true"`
- Focus first interactive element on open
- Close on Escape

**Post Grid:**
- Images have alt text from post metadata
- Cards are focusable with Enter to activate

---

## 9. Error Handling

### 9.1 Error States

| Scenario | Handling |
|----------|----------|
| **Post not found** | Show 404 message, link to home |
| **Image load failure** | Show placeholder, log to console |
| **Markdown parse error** | Show raw content, log error |
| **JSON fetch failure** | Show error message, retry button |
| **TMDB image unavailable** | Show generic poster placeholder |

### 9.2 Offline Behavior

**Progressive Enhancement:**
- HTML content loads without JS
- Posts readable if JS fails (server-rendered option for Phase 3)

**Future Consideration:**
- Service worker for offline viewing of visited content

---

## 10. Content Management Workflow

### 10.1 Adding a Blog Post

```bash
# 1. Create image folder
mkdir -p assets/images/my-new-post

# 2. Add images
cp ~/photos/*.jpg assets/images/my-new-post/

# 3. Create post file
touch content/posts/2024-12-01-my-new-post.md

# 4. Write content with frontmatter
# (see schema in 5.2.2)

# 5. Update manifest
# Add entry to content/posts/index.json

# 6. Deploy
git add . && git commit -m "Add post: My New Post" && git push
```

### 10.2 Adding a Movie/TV Entry

```bash
# 1. Find TMDB ID
# Search on themoviedb.org

# 2. Add entry to data/movies.json
{
  "id": "movie-{tmdbId}",
  "tmdbId": 12345,
  "type": "movie",
  "title": "Movie Title",
  "year": 2024,
  "posterPath": "/abc123.jpg",
  "rating": 4,
  "watchedDate": "2024-12-01",
  "review": "My thoughts..."
}

# 3. Deploy
git add . && git commit -m "Add: Movie Title (2024)" && git push
```

### 10.3 Future: Admin Helper Script

A local Node.js script could streamline this:

```bash
npm run add-movie -- --search "Fight Club"
# Interactive: Select from results, enter rating/review
# Auto-updates movies.json
```

---

## 11. Deployment & Infrastructure

### 11.1 Vercel Configuration

**`vercel.json`:**
```json
{
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    },
    {
      "source": "/(.*).html",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=0, must-revalidate" }
      ]
    }
  ],
  "rewrites": [
    { "source": "/post/:slug", "destination": "/post.html" },
    { "source": "/catalogue/:id", "destination": "/catalogue.html" }
  ]
}
```

### 11.2 Environment Variables

| Variable | Usage | Where Set |
|----------|-------|-----------|
| `TMDB_API_KEY` | Movie search (future) | Vercel dashboard |

### 11.3 Deployment Workflow

```
Local Development:
  npx serve .        # or VS Code Live Server

Production:
  git push origin main → Vercel auto-deploys
  
Preview:
  Pull request → Vercel creates preview URL
```

---

## 12. Future Considerations (Phase 3+)

| Feature | Effort | Value |
|---------|--------|-------|
| **RSS Feed** | Low | Medium — for subscribers |
| **Search** | Medium | Medium — client-side fuzzy search |
| **Dark/Light Toggle** | Low | Low — dark is the brand |
| **Reading Time** | Low | Low — nice to have for text posts |
| **Related Posts** | Medium | Medium — by shared tags |
| **Export Tools** | Medium | High — backup to Markdown/JSON |
| **Simple Admin UI** | High | Medium — for quicker edits |
| **Webmentions** | High | Low — indie web integration |

---

## 13. Implementation Phases

### Phase 1: Blog Foundation (Weeks 1-2)

| Task | Estimate | Deliverable |
|------|----------|-------------|
| Project setup + file structure | 2h | Repo with structure |
| Design system CSS | 4h | `css/*.css` files |
| Blog home gallery | 6h | `index.html` + `blog.js` |
| Post detail view | 4h | `post.html` + routing |
| Lightbox component | 4h | `lightbox.js` |
| Sample content | 2h | 3-5 test posts |
| Vercel deployment | 1h | Live site |

**Phase 1 Total: ~23 hours**

### Phase 2: Catalogue (Weeks 3-4)

| Task | Estimate | Deliverable |
|------|----------|-------------|
| Catalogue grid | 4h | `catalogue.html` |
| Detail panel | 4h | Side panel component |
| Filtering + sorting | 3h | UI controls + logic |
| Data migration | 2h | Import existing entries |
| Statistics page | 6h | `catalogue-stats.html` |

**Phase 2 Total: ~19 hours**

### Phase 3: Polish (Week 5+)

| Task | Estimate | Deliverable |
|------|----------|-------------|
| Performance optimization | 4h | Image optimization, lazy loading |
| Accessibility audit | 3h | WCAG compliance |
| SEO basics | 2h | Meta tags, OG images |
| Documentation | 2h | README, content guide |

**Phase 3 Total: ~11 hours**

---

## 14. Acceptance Criteria Checklist

### Blog (Phase 1 Complete When...)

- [ ] Grid displays posts from `index.json`
- [ ] Clicking post opens detail view
- [ ] URL updates for shareable links
- [ ] Lightbox works with keyboard + touch
- [ ] Tag filtering works
- [ ] Loads more posts on scroll/button
- [ ] Lighthouse performance ≥90
- [ ] Works on mobile Safari + Chrome

### Catalogue (Phase 2 Complete When...)

- [ ] Poster grid displays from `movies.json`
- [ ] Detail panel shows rating + review
- [ ] Movie/TV toggle works
- [ ] Sorting works (date, rating, title)
- [ ] Stats page shows basic metrics
- [ ] TMDB images load with fallbacks

---

## Appendix A: Content Guidelines

### Image Specifications

| Context | Recommended Size | Format |
|---------|-----------------|--------|
| Blog thumbnail | 600×600 max | WebP/JPEG |
| Blog full image | 1920px wide max | WebP/JPEG |
| Post hero image | 1200×630 (OG ratio) | WebP/JPEG |

### Writing Style

- **Reviews:** 1-3 sentences, personal reaction over summary
- **Post captions:** Conversational, lowercase okay
- **Tags:** Lowercase, hyphenated (`film-photography`)

---

## Appendix B: Reference Sites

**Inspiration:**
- [Tumblr](https://tumblr.com) — Post types, reblog aesthetic
- [Letterboxd](https://letterboxd.com) — Film catalogue UX
- [VSCO](https://vsco.co) — Minimal photo grid
- [Rauno Freiberg](https://rauno.me) — Personal site execution

---

*Document maintained by site owner. Last review: December 2024*
