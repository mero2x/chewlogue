# PLANNING.md — 丸 (Maru) Project Planning

> Strategic overview of the project's vision, architecture, and technical foundation.

---

## 1. Vision

### 1.1 What Is Maru?

丸 (Maru, meaning "circle" in Japanese) is a personal web application that combines:

- **A Tumblr-style microblog** — Visual-first posts with photos, photosets, text, and quotes
- **A Letterboxd-style catalogue** — Personal movie and TV tracking with ratings and reviews

### 1.2 Why Build This?

| Problem | Solution |
|---------|----------|
| Social platforms own your content | Self-hosted, version-controlled content you own forever |
| Existing tools are bloated | Minimal codebase with zero runtime dependencies |
| Hosting costs add up | Free-tier hosting with no database costs |
| Complex CMS systems | Content as Markdown/JSON files in the repo |
| Framework churn | Vanilla tech that works today and in 10 years |

### 1.3 Design Philosophy

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   "The best code is no code. The second best is simple     │
│    code that does exactly what's needed and nothing more."  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Core tenets:**

1. **Simplicity over features** — Only build what's actually needed
2. **Longevity over trends** — Vanilla tech outlasts frameworks
3. **Speed over polish** — Ship fast, iterate based on real usage
4. **Ownership over convenience** — Control your data and presentation

### 1.4 Target User

**Primary:** The site owner (single user)
- Publishes photo-centric blog posts
- Logs movies/TV with short reviews
- Values aesthetic minimalism
- Comfortable editing Markdown/JSON files

**Secondary:** Visitors
- Browse visual content
- Read movie opinions
- Discover via shared links

### 1.5 Success Criteria

| Metric | Target |
|--------|--------|
| Time to publish a post | <5 minutes |
| Page load (3G) | <2 seconds |
| Monthly hosting cost | $0 |
| Maintenance burden | <1 hour/month |
| Lighthouse score | ≥95 all categories |

---

## 2. Architecture

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         BROWSER                                  │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │  index.html │  │  post.html  │  │ catalogue.  │             │
│  │  (Blog)     │  │  (Detail)   │  │    html     │             │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘             │
│         │                │                │                     │
│         ▼                ▼                ▼                     │
│  ┌─────────────────────────────────────────────────┐           │
│  │              Vanilla JavaScript                  │           │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌───────┐  │           │
│  │  │ blog.js │ │router.js│ │lightbox │ │catalog│  │           │
│  │  └─────────┘ └─────────┘ └─────────┘ └───────┘  │           │
│  └─────────────────────────────────────────────────┘           │
│                            │                                    │
│                            ▼                                    │
│  ┌─────────────────────────────────────────────────┐           │
│  │                   CSS Modules                    │           │
│  │  base.css │ layout.css │ components.css │ etc.  │           │
│  └─────────────────────────────────────────────────┘           │
└─────────────────────────────────────────────────────────────────┘
                             │
                             │ HTTPS
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      VERCEL EDGE                                 │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Static Files │  │   Rewrites   │  │    Cache     │          │
│  │  HTML/CSS/JS │  │ /post/:slug  │  │  Immutable   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                             │
                             │ Fetch
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      CONTENT LAYER                               │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────┐    ┌──────────────────────┐          │
│  │  content/posts/      │    │  data/               │          │
│  │  ├── index.json      │    │  └── movies.json     │          │
│  │  └── *.md            │    │                      │          │
│  └──────────────────────┘    └──────────────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                             │
                             │ Image URLs
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                             │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────┐                                       │
│  │  TMDB Image CDN      │  (movie posters only)                 │
│  │  image.tmdb.org      │                                       │
│  └──────────────────────┘                                       │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Data Flow

#### Blog Post Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Author     │     │    GitHub    │     │   Vercel     │
│   writes     │────▶│    repo      │────▶│   deploys    │
│   Markdown   │     │   (push)     │     │   static     │
└──────────────┘     └──────────────┘     └──────────────┘
                                                 │
                                                 ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Visitor    │◀────│   Browser    │◀────│   Edge CDN   │
│   reads      │     │   renders    │     │   serves     │
│   post       │     │   Markdown   │     │   files      │
└──────────────┘     └──────────────┘     └──────────────┘
```

#### Movie Catalogue Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Author     │     │  movies.json │     │   Browser    │
│   adds       │────▶│  (in repo)   │────▶│   fetches    │
│   entry      │     │              │     │   JSON       │
└──────────────┘     └──────────────┘     └──────────────┘
                                                 │
                                                 ▼
                                          ┌──────────────┐
                                          │  TMDB CDN    │
                                          │  (posters)   │
                                          └──────────────┘
```

### 2.3 Component Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        APP SHELL                             │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                    Navigation                        │    │
│  │              丸              Blog | Catalogue        │    │
│  └─────────────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  BLOG SECTION                   CATALOGUE SECTION           │
│  ┌───────────────────┐          ┌───────────────────┐      │
│  │   PostGallery     │          │   PosterGrid      │      │
│  │   ┌─────┬─────┐   │          │   ┌─────┬─────┐   │      │
│  │   │Card │Card │   │          │   │Poster│Poster│  │      │
│  │   ├─────┼─────┤   │          │   ├─────┼─────┤   │      │
│  │   │Card │Card │   │          │   │Poster│Poster│  │      │
│  │   └─────┴─────┘   │          │   └─────┴─────┘   │      │
│  └───────────────────┘          └───────────────────┘      │
│           │                              │                  │
│           ▼                              ▼                  │
│  ┌───────────────────┐          ┌───────────────────┐      │
│  │   PostDetail      │          │   DetailPanel     │      │
│  │   (modal/page)    │          │   (side panel)    │      │
│  └───────────────────┘          └───────────────────┘      │
│           │                                                 │
│           ▼                                                 │
│  ┌───────────────────┐                                     │
│  │   Lightbox        │                                     │
│  │   (image viewer)  │                                     │
│  └───────────────────┘                                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 2.4 State Management

No external state library. Simple module-scoped state:

```javascript
// Each module manages its own state
const BlogModule = {
  state: {
    posts: [],           // All posts from index.json
    filteredPosts: [],   // After tag filter applied
    currentTag: null,    // Active filter
    currentPage: 1,      // Pagination
    isLoading: false     // Loading state
  }
};

const CatalogueModule = {
  state: {
    entries: [],         // All movies/TV
    activeType: 'all',   // 'all' | 'movie' | 'tv'
    sortBy: 'date',      // 'date' | 'rating' | 'title'
    selectedEntry: null  // Currently viewing
  }
};
```

### 2.5 URL Structure & Routing

| URL | Page | Behavior |
|-----|------|----------|
| `/` | Blog home | Shows post gallery |
| `/post/{slug}` | Post detail | Modal with pushState |
| `/?tag={tag}` | Filtered blog | Gallery filtered by tag |
| `/catalogue` | Movie grid | Shows all entries |
| `/catalogue?type=movie` | Filtered catalogue | Movies only |
| `/catalogue?type=tv` | Filtered catalogue | TV only |
| `/catalogue/{id}` | Movie detail | Side panel with pushState |

**Routing approach:** Client-side with `history.pushState()`, Vercel rewrites for direct URL access.

---

## 3. Technology Stack

### 3.1 Stack Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND                                │
├─────────────────────────────────────────────────────────────┤
│  Language      │  HTML5, CSS3, JavaScript (ES6+)            │
│  Framework     │  None (vanilla)                            │
│  CSS Approach  │  Vanilla CSS with custom properties        │
│  JS Approach   │  ES6 modules, no transpilation             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      CONTENT                                 │
├─────────────────────────────────────────────────────────────┤
│  Blog Posts    │  Markdown files with YAML frontmatter      │
│  Movie Data    │  JSON file                                 │
│  Images        │  Static files in /assets                   │
│  Manifest      │  JSON index of all posts                   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    INFRASTRUCTURE                            │
├─────────────────────────────────────────────────────────────┤
│  Hosting       │  Vercel (free tier)                        │
│  CDN           │  Vercel Edge Network                       │
│  Version Ctrl  │  GitHub                                    │
│  CI/CD         │  Vercel auto-deploy on push                │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   EXTERNAL SERVICES                          │
├─────────────────────────────────────────────────────────────┤
│  Movie Posters │  TMDB Image CDN (no API key for images)    │
│  Fonts         │  Google Fonts or self-hosted               │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| HTML5 | — | Semantic markup |
| CSS3 | — | Styling with custom properties |
| JavaScript | ES2020+ | Interactivity, no transpilation |

**Browser Support Target:**
- Chrome/Edge 88+ (2021)
- Firefox 85+ (2021)
- Safari 14+ (2020)
- No IE11 support

### 3.3 Runtime Dependencies

| Library | Version | Size (min) | Purpose |
|---------|---------|------------|---------|
| marked | 9.x | ~7KB | Markdown → HTML parsing |
| DOMPurify | 3.x | ~10KB | XSS sanitization |

**Total runtime JS:** ~17KB (libraries) + ~13KB (app code) = **~30KB**

**Loading strategy:**
```html
<!-- In <head> -->
<link rel="preload" href="/js/marked.min.js" as="script">

<!-- Before </body> -->
<script src="/js/marked.min.js" defer></script>
<script src="/js/purify.min.js" defer></script>
<script type="module" src="/js/main.js" defer></script>
```

### 3.4 Development Dependencies

| Tool | Purpose | Required? |
|------|---------|-----------|
| Node.js | Running local server and scripts | Yes |
| serve | Local development server | Yes |
| Git | Version control | Yes |
| VS Code | Code editing | Recommended |

**No build-time dependencies:**
- ❌ No webpack/Vite/Parcel
- ❌ No Babel/TypeScript
- ❌ No Sass/Less/PostCSS
- ❌ No npm scripts for building

### 3.5 Infrastructure

| Service | Tier | Cost | Limits |
|---------|------|------|--------|
| Vercel | Hobby (free) | $0/mo | 100GB bandwidth, 6000 min build |
| GitHub | Free | $0/mo | Unlimited public repos |
| TMDB | Free | $0/mo | Rate limited (40 req/10s) |

### 3.6 Technology Decision Log

| Decision | Choice | Alternatives Considered | Rationale |
|----------|--------|------------------------|-----------|
| Framework | None (vanilla) | React, Vue, Svelte | Zero overhead, no build step, longevity |
| CSS | Vanilla + variables | Tailwind, Sass | No build step, native cascade |
| Markdown | marked.js | markdown-it, showdown | Smallest size, active maintenance |
| Hosting | Vercel | Netlify, GitHub Pages | Best DX, free tier, edge network |
| Database | None (JSON files) | SQLite, Supabase | Zero cost, version controlled |
| CMS | None (files in repo) | Contentful, Sanity | No API limits, full control |

---

## 4. Required Tools

### 4.1 Essential Tools (Must Have)

#### Git
```bash
# macOS
brew install git

# Windows
winget install Git.Git

# Linux
sudo apt install git
```

**Verify:** `git --version` → v2.30+

#### Node.js
```bash
# macOS
brew install node

# Windows
winget install OpenJS.NodeJS.LTS

# Linux
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
```

**Verify:** `node --version` → v18+ LTS

#### Local Development Server
```bash
# Install globally
npm install -g serve

# Or use npx (no install)
npx serve .
```

**Usage:** `serve .` in project root → http://localhost:3000

### 4.2 Recommended Tools

#### Code Editor: VS Code

**Extensions:**
| Extension | Purpose |
|-----------|---------|
| Live Server | Alternative local server with hot reload |
| Prettier | Code formatting |
| ESLint | JavaScript linting |
| CSS Peek | CSS class navigation |
| Image Preview | Preview images in editor |
| Markdown All in One | Markdown editing support |

**Settings (`.vscode/settings.json`):**
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "css.validate": true,
  "emmet.includeLanguages": {
    "javascript": "javascriptreact"
  }
}
```

#### Image Optimization

```bash
# Install ImageMagick for batch processing
brew install imagemagick  # macOS
sudo apt install imagemagick  # Linux

# Convert to WebP
magick input.jpg -quality 80 output.webp

# Resize for web
magick input.jpg -resize 1920x1920\> output.jpg
```

**Online alternative:** [Squoosh](https://squoosh.app) (Google's free tool)

#### Favicon Generator

**Tool:** [RealFaviconGenerator](https://realfavicongenerator.net)

Generates all required sizes and formats from a single image.

### 4.3 External Accounts Required

| Service | URL | Purpose |
|---------|-----|---------|
| GitHub | github.com | Source code hosting |
| Vercel | vercel.com | Hosting + deployment |
| TMDB | themoviedb.org | Movie poster images |

**Setup order:**
1. Create GitHub account (if needed)
2. Create repo for project
3. Sign up for Vercel with GitHub
4. Connect repo to Vercel
5. (Optional) Get TMDB API key for future search features

### 4.4 Browser DevTools

Essential for development:

| Feature | Use For |
|---------|---------|
| Elements panel | HTML/CSS inspection |
| Console | JavaScript debugging |
| Network tab | Request monitoring, performance |
| Lighthouse | Performance/accessibility audits |
| Application tab | Storage, cache inspection |
| Device toolbar | Responsive design testing |

**Keyboard shortcuts (Chrome/Edge):**
- `F12` or `Cmd+Option+I` — Open DevTools
- `Cmd+Shift+M` — Toggle device mode
- `Cmd+Shift+C` — Inspect element

### 4.5 Optional Power Tools

| Tool | Purpose | Install |
|------|---------|---------|
| HTTPie | API testing | `brew install httpie` |
| jq | JSON manipulation | `brew install jq` |
| bat | Better `cat` for code | `brew install bat` |
| fzf | Fuzzy file finder | `brew install fzf` |

---

## 5. Development Workflow

### 5.1 Local Development

```bash
# Clone repo
git clone https://github.com/username/maru.git
cd maru

# Start local server
npx serve .
# → http://localhost:3000

# Make changes, refresh browser to see updates
```

### 5.2 Content Workflow

#### New Blog Post
```bash
# 1. Create image directory
mkdir -p assets/images/my-post-slug

# 2. Add optimized images
cp ~/photos/*.jpg assets/images/my-post-slug/

# 3. Create post file
cat > content/posts/2024-12-15-my-post-slug.md << 'EOF'
---
slug: my-post-slug
title: My Post Title
date: 2024-12-15
type: photoset
thumbnail: /assets/images/my-post-slug/thumb.jpg
images:
  - src: /assets/images/my-post-slug/01.jpg
    alt: Description
tags: [tag1, tag2]
---

Post content in Markdown...
EOF

# 4. Add to manifest (content/posts/index.json)
# 5. Commit and push
git add . && git commit -m "Add: My Post Title" && git push
```

#### New Movie Entry
```bash
# 1. Find TMDB ID at themoviedb.org
# 2. Add to data/movies.json
# 3. Commit and push
git add . && git commit -m "Log: Movie Title (2024)" && git push
```

### 5.3 Deployment

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│    Local     │     │    GitHub    │     │    Vercel    │
│    Edit      │────▶│    Push      │────▶│    Deploy    │
└──────────────┘     └──────────────┘     └──────────────┘
                                                 │
                     Automatic                   │
                     (~30 seconds)               ▼
                                          ┌──────────────┐
                                          │    Live!     │
                                          │  maru.vercel │
                                          │    .app      │
                                          └──────────────┘
```

**Preview deployments:** Every pull request gets a unique preview URL.

---

## 6. Project Phases

### Phase 1: Blog Foundation (Current)

**Scope:**
- [x] Project structure
- [ ] Design system (CSS)
- [ ] Blog home gallery
- [ ] Post detail view
- [ ] Lightbox component
- [ ] Tag filtering
- [ ] Pagination/infinite scroll
- [ ] Vercel deployment

**Timeline:** 2 weeks
**Effort:** ~23 hours

### Phase 2: Catalogue

**Scope:**
- [ ] Catalogue grid
- [ ] Detail panel
- [ ] Type filtering (movie/TV)
- [ ] Sorting options
- [ ] Data migration
- [ ] Statistics page

**Timeline:** 2 weeks
**Effort:** ~19 hours

### Phase 3: Polish

**Scope:**
- [ ] Performance optimization
- [ ] Accessibility audit
- [ ] SEO (meta tags, OG images)
- [ ] Documentation

**Timeline:** 1 week
**Effort:** ~11 hours

### Future Considerations

| Feature | Phase | Effort |
|---------|-------|--------|
| RSS feed | 4 | Low |
| Search | 4 | Medium |
| Admin helper script | 4 | Medium |
| Offline support (SW) | 5 | High |

---

## 7. Risk Assessment

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| TMDB removes free image access | High | Low | Cache posters locally as backup |
| Vercel changes free tier | Medium | Low | Site is static, easy to migrate |
| Browser drops ES6 module support | Low | Very Low | All major browsers committed |
| marked.js abandoned | Low | Low | Easy to swap parsers |
| Content grows too large for JSON | Medium | Medium | Paginate or split files |

---

## 8. Quick Reference

### Key URLs

| Resource | URL |
|----------|-----|
| Production site | `https://maru.vercel.app` (TBD) |
| GitHub repo | `https://github.com/username/maru` (TBD) |
| Vercel dashboard | `https://vercel.com/dashboard` |
| TMDB | `https://themoviedb.org` |
| TMDB images | `https://image.tmdb.org/t/p/{size}/{path}` |

### Commands Cheatsheet

```bash
# Development
npx serve .                    # Start local server

# Git
git add . && git commit -m "message" && git push  # Deploy

# Image optimization
magick in.jpg -resize 1920x -quality 80 out.webp
```

### File Locations

| Content | Location |
|---------|----------|
| Blog posts | `content/posts/*.md` |
| Post manifest | `content/posts/index.json` |
| Movie data | `data/movies.json` |
| Blog images | `assets/images/{post-slug}/` |
| Design tokens | `css/base.css` |

---

*Last updated: December 2024*
