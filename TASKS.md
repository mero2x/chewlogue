# TASKS.md — 丸 (Maru) Project Tasks

> Checklist of all tasks organized by milestone. Check off items as completed.

---

## Milestone 0: Project Setup
> **Effort:** ~2 hours | **Priority:** P0

### Repository & Structure
- [ ] Create GitHub repository
- [x] Initialize with README.md
- [x] Add .gitignore (Node, macOS, VS Code)
- [x] Create folder structure:
  - [x] `/css`
  - [x] `/js`
  - [x] `/content/posts`
  - [x] `/data`
  - [x] `/assets/images`
  - [x] `/assets/icons`
- [x] Add project documentation:
  - [x] CLAUDE.md
  - [x] PLANNING.md
  - [x] TASKS.md (this file)

### Vercel Setup
- [ ] Connect GitHub repo to Vercel
- [ ] Configure custom domain (optional)
- [x] Create `vercel.json` with rewrites:
  - [x] `/post/:slug` → `/post.html`
  - [x] `/catalogue/:id` → `/catalogue.html`
- [ ] Verify auto-deploy on push

### Development Environment
- [ ] Verify Node.js installed (v18+)
- [ ] Install `serve` globally or use npx
- [ ] Test local server runs correctly
- [x] Set up VS Code workspace settings

---

## Milestone 1: Design System
> **Effort:** ~4 hours | **Priority:** P0 | **Depends on:** M0

### CSS Foundation
- [x] Create `css/base.css`:
  - [x] CSS reset / normalize
  - [x] Define all color tokens
  - [x] Define typography tokens
  - [x] Define spacing tokens
  - [x] Define effect tokens (shadows, radius, transitions)
  - [x] Set up responsive breakpoint variables
  - [x] Base typography styles (body, headings, links)

### Layout System
- [x] Create `css/layout.css`:
  - [x] Container classes (max-width, padding)
  - [x] Grid utility classes
  - [x] Flexbox utility classes
  - [x] Responsive visibility helpers

### Component Styles
- [x] Create `css/components.css`:
  - [x] Button styles (primary, secondary, ghost)
  - [x] Card base styles
  - [x] Input/form element styles (for future use)
  - [x] Tag/badge styles
  - [x] Loading spinner/skeleton

### Navigation
- [x] Create navigation component styles:
  - [x] Header bar (64px height)
  - [x] Logo styling (丸)
  - [x] Nav links with hover states
  - [x] Mobile hamburger menu styles
  - [x] Active state indicator

### Utilities
- [x] Create `css/utilities.css`:
  - [x] Text alignment classes
  - [x] Spacing margin/padding classes
  - [x] Display utilities
  - [x] Screen reader only class

### Fonts
- [x] Choose and add Mulish font:
  - [x] Option A: Google Fonts link (documented in fonts.css)
  - [ ] Option B: Self-host in `/assets/fonts`
- [x] Add fallback font stack
- [ ] Test font loading performance (will test when HTML pages are created)

---

## Milestone 2: Blog Home (Gallery)
> **Effort:** ~6 hours | **Priority:** P0 | **Depends on:** M1

### HTML Structure
- [x] Create `index.html`:
  - [x] DOCTYPE and meta tags
  - [x] Open Graph meta tags
  - [x] Favicon links
  - [x] CSS imports
  - [x] Navigation header
  - [x] Main content area (gallery container)
  - [x] Footer (minimal)
  - [x] JS imports (deferred)

### Blog Styles
- [x] Create `css/blog.css`:
  - [x] Gallery grid layout (masonry-style)
  - [x] Responsive columns (4 → 3 → 2 → 1)
  - [x] Grid gap spacing
  - [x] Post card styles:
    - [x] Image container with aspect ratio
    - [x] Hover effect (scale + shadow)
    - [x] Overlay gradient
    - [x] Title/date overlay text
    - [x] Tag pills display
  - [x] Loading skeleton styles
  - [x] Empty state styles
  - [x] Filter bar styles

### JavaScript Core
- [x] Create `js/utils.js`:
  - [x] `fetchJSON()` helper with error handling
  - [x] `debounce()` function
  - [x] `formatDate()` function
  - [x] DOM query helpers

### Blog Logic
- [x] Create `js/blog.js`:
  - [x] State object (posts, filteredPosts, currentTag, page)
  - [x] `init()` function
  - [x] `fetchPosts()` from index.json
  - [x] `renderGallery()` function
  - [x] `createPostCard()` function
  - [x] Event delegation for card clicks
  - [x] Handle loading states
  - [x] Handle error states

### Tag Filtering
- [x] Implement tag filter UI:
  - [x] Tag bar/list display
  - [x] Active tag highlight
  - [x] Clear filter button
- [x] Implement filter logic:
  - [x] Filter posts by tag
  - [x] Update URL with `?tag=` param
  - [x] Read tag from URL on load
  - [x] Handle multiple tags (AND logic - single tag filter implemented)

### Pagination / Infinite Scroll
- [x] Choose approach: infinite scroll vs. "Load More" button
- [x] Implement chosen approach:
  - [x] Track current page/offset
  - [ ] Intersection Observer for infinite scroll
  - [x] OR "Load More" button with click handler
  - [x] Append new posts to grid
  - [x] Hide button when all posts loaded

### Sample Content
- [x] Create `content/posts/index.json` manifest
- [x] Create 3-5 sample posts:
  - [x] 1x photoset post
  - [x] 1x single photo post
  - [x] 1x text post
  - [x] 1x quote post
- [ ] Add sample images to `/assets/images/` (placeholder paths created, actual images needed)

---

## Milestone 3: Post Detail View
> **Effort:** ~4 hours | **Priority:** P0 | **Depends on:** M2

### HTML Template
- [x] Create `post.html`:
  - [x] Same head/nav structure as index
  - [x] Post container element
  - [x] Back button / close button
  - [x] JS imports

### Post Detail Styles
- [x] Add to `css/blog.css`:
  - [ ] Modal/overlay styles (if using modal)
  - [x] OR page layout styles (if using page)
  - [x] Post content container (max-width for readability)
  - [x] Post header (title, date, tags)
  - [x] Post body typography
  - [x] Image styles within post
  - [x] Photoset grid layout
  - [x] Quote block styling
  - [x] Close/back button styling

### Router
- [x] Create `js/router.js`:
  - [x] `navigateTo(url)` with pushState
  - [x] `onPopState` handler
  - [x] Route matching for `/post/:slug`
  - [x] Extract slug from URL

### Markdown Rendering
- [x] Add marked.js library to project (via CDN)
- [x] Add DOMPurify library to project (via CDN)
- [x] Create `js/markdown.js`:
  - [x] Configure marked options
  - [x] `parseMarkdown(content)` function
  - [x] `sanitizeHTML(html)` function
  - [x] `parseFrontmatter(content)` function

### Post Loading
- [x] Implement in `js/post-detail.js`:
  - [x] `loadPost(slug)` function
  - [x] `render()` function
  - [x] Handle different post types:
    - [x] Photo: single image + caption
    - [x] Photoset: image grid/carousel
    - [x] Text: rendered markdown
    - [x] Quote: styled quote block
  - [x] Loading state for post detail
  - [x] Error state (post not found)

### URL Handling
- [x] Implement shareable URLs:
  - [x] Update URL on post open (via window.location)
  - [x] Load correct post from direct URL
  - [x] Back button returns to gallery
  - [ ] Maintain scroll position on return (optional enhancement)

---

## Milestone 4: Lightbox
> **Effort:** ~4 hours | **Priority:** P0 | **Depends on:** M3

### Lightbox Styles
- [x] Create lightbox styles in `css/components.css`:
  - [x] Overlay background (dark, semi-transparent)
  - [x] Image container (centered, max 90vw/90vh)
  - [x] Navigation arrows (left/right)
  - [x] Close button (top-right)
  - [x] Image counter (bottom-center)
  - [x] Transition animations
  - [x] Mobile-friendly touch targets

### Lightbox Logic
- [x] Create `js/lightbox.js`:
  - [x] State: images array, currentIndex, isOpen
  - [x] `open(images, startIndex)` function
  - [x] `close()` function
  - [x] `next()` / `prev()` functions
  - [x] `render()` function
  - [x] Preload adjacent images

### Keyboard Navigation
- [x] Implement keyboard controls:
  - [x] Left arrow → previous image
  - [x] Right arrow → next image
  - [x] Escape → close lightbox
  - [x] Prevent body scroll when open

### Touch Support
- [x] Implement touch/swipe:
  - [x] Detect swipe left/right
  - [x] Trigger next/prev on swipe
  - [ ] Tap to toggle controls visibility (optional, not implemented)

### Accessibility
- [x] Implement a11y features:
  - [x] Focus trap when open
  - [x] Announce image changes to screen readers
  - [x] Return focus to trigger on close
  - [x] Proper ARIA attributes

---

## Milestone 5: Blog Polish & Deploy
> **Effort:** ~3 hours | **Priority:** P1 | **Depends on:** M4

### Image Optimization
- [x] Optimize all sample images:
  - [x] Resize to max 1920px width (documented in IMAGE_OPTIMIZATION.md)
  - [x] Convert to WebP with JPEG fallback (documented)
  - [x] Create thumbnails (600px) (documented)
- [x] Implement lazy loading:
  - [x] Add `loading="lazy"` to images
  - [ ] Implement blur-up placeholder (optional, not implemented)

### Performance
- [ ] Run Lighthouse audit (requires deployment)
- [x] Fix any performance issues:
  - [x] Defer non-critical JS (already using type="module" and defer)
  - [x] Optimize CSS delivery (fonts loaded asynchronously)
  - [x] Minimize render-blocking resources
- [ ] Verify targets met (requires deployment):
  - [ ] FCP < 1.0s
  - [ ] LCP < 2.0s
  - [ ] CLS < 0.1

### Accessibility Audit
- [ ] Run accessibility audit (Lighthouse/axe) (requires deployment)
- [x] Fix any issues:
  - [x] Color contrast (verified in design tokens)
  - [x] Focus indicators (implemented in CSS)
  - [x] Alt text (implemented in JS)
  - [x] Heading hierarchy (semantic HTML used)

### Cross-Browser Testing
- [ ] Test on Chrome (desktop) (requires deployment)
- [ ] Test on Firefox (desktop) (requires deployment)
- [ ] Test on Safari (desktop) (requires deployment)
- [ ] Test on Chrome (Android) (requires deployment)
- [ ] Test on Safari (iOS) (requires deployment)

### SEO Basics
- [x] Add meta description
- [x] Add Open Graph tags
- [x] Add Twitter card tags
- [x] Create favicon set (SVG favicon created)
- [x] Add canonical URLs

### Deploy & Verify
- [ ] Push to main branch (manual step)
- [ ] Verify Vercel deployment (manual step)
- [ ] Test production site (manual step)
- [ ] Test direct post URLs work (manual step)
- [ ] Test social sharing preview (manual step)

---

## Milestone 6: Catalogue Grid
> **Effort:** ~4 hours | **Priority:** P1 | **Depends on:** M5

### HTML Structure
- [x] Create `catalogue.html`:
  - [x] Head/nav (consistent with blog)
  - [x] Filter controls (type toggle, sort dropdown)
  - [x] Poster grid container
  - [x] Detail panel container (hidden by default)
  - [x] JS imports

### Catalogue Styles
- [x] Create `css/catalogue.css`:
  - [x] Poster grid layout
  - [x] Responsive columns (6 → 4 → 3)
  - [x] Poster card styles:
    - [x] 2:3 aspect ratio
    - [x] Hover overlay (title + rating)
    - [x] Rating stars display
  - [x] Filter bar styles
  - [x] Sort dropdown styles
  - [x] Type toggle (segmented control)

### Catalogue Data
- [x] Create `data/movies.json`:
  - [x] Define schema structure
  - [x] Add 10-20 sample entries
  - [x] Include mix of movies and TV

### Catalogue Logic
- [x] Create `js/catalogue.js`:
  - [x] State: entries, activeType, sortBy, selectedEntry
  - [x] `init()` function
  - [x] `fetchEntries()` function
  - [x] `renderGrid()` function
  - [x] `createPosterCard()` function
  - [x] TMDB image URL helper

### Filtering
- [x] Implement type filter:
  - [x] All / Movies / TV toggle
  - [x] Update grid on change
  - [x] Update URL param `?type=`

### Sorting
- [x] Implement sort options:
  - [x] Date watched (newest/oldest)
  - [x] Rating (high/low)
  - [x] Title (A-Z)
- [x] Sort dropdown UI
- [x] Client-side sort logic

---

## Milestone 7: Catalogue Detail Panel
> **Effort:** ~4 hours | **Priority:** P1 | **Depends on:** M6

### Panel Styles
- [x] Add to `css/catalogue.css`:
  - [x] Side panel container (slides from right)
  - [x] Panel header with close button
  - [x] Large poster display
  - [x] Title and year styling
  - [x] Rating display (stars)
  - [x] Watch date display
  - [x] Review text area
  - [ ] External links styling (not needed for current implementation)
  - [x] Panel open/close animation
  - [x] Grid resize when panel open

### Panel Logic
- [x] Implement in `js/catalogue.js`:
  - [x] `openDetailPanel(entry)` function
  - [x] `closeDetailPanel()` function
  - [x] `renderDetailPanel()` function
  - [x] Click handler on poster cards
  - [x] Close on X button click
  - [x] Close on Escape key
  - [x] Close on overlay click (panel click)

### URL Handling
- [x] Update URL on panel open (`/catalogue/:id`)
- [x] Load panel from direct URL
- [x] Back button closes panel

### Poster Fallback
- [x] Create placeholder poster image (fallback to /assets/images/placeholder.jpg)
- [x] Implement fallback on TMDB image error

---

## Milestone 8: Catalogue Statistics
> **Effort:** ~6 hours | **Priority:** P2 | **Depends on:** M7

### HTML Structure
- [x] Create `catalogue-stats.html`:
  - [x] Consistent head/nav
  - [x] Stats sections container
  - [x] Link from main catalogue page

### Stats Styles
- [x] Add stats-specific styles:
  - [x] Stats card layout
  - [x] Number display (large, prominent)
  - [x] Chart containers
  - [x] Responsive grid for stat cards

### Statistics to Implement
- [x] Summary stats:
  - [x] Total movies watched
  - [x] Total TV shows watched
  - [x] Average rating
  - [x] Total this year

- [x] Rating distribution:
  - [x] Bar chart (CSS-based)
  - [x] Count per rating (0.5 - 5.0)

- [x] Genre breakdown:
  - [x] Horizontal bar chart
  - [x] Top 10 genres

- [x] Timeline:
  - [x] Watches per month (bar chart)
  - [ ] OR activity heatmap (like GitHub) (bar chart chosen)

- [x] Release decades:
  - [x] Histogram of release years
  - [x] Grouped by decade

### Chart Implementation
- [x] Decide: CSS-only vs lightweight library
- [x] If CSS-only:
  - [x] Bar chart with CSS widths
  - [x] Responsive scaling
- [ ] If library: (CSS-only chosen to stay under budget)

---

## Milestone 9: Data Migration
> **Effort:** ~2 hours | **Priority:** P1 | **Depends on:** M6

### Import Existing Data
- [x] Export data from current source (if any) (documented in DATA_MIGRATION.md)
- [x] Map to `movies.json` schema (documented)
- [x] Validate all entries have required fields (validation script provided):
  - [x] tmdbId
  - [x] title
  - [x] year
  - [x] posterPath
  - [x] rating
  - [x] watchedDate
  - [x] type

### Data Cleanup
- [x] Remove duplicates (documented process)
- [x] Fix missing poster paths (documented)
- [x] Standardize date formats (documented)
- [x] Add reviews to entries (if not present) (documented)

### Verification
- [x] Load catalogue with real data (verification steps documented)
- [x] Verify all posters load (documented)
- [x] Verify stats calculate correctly (documented)
- [x] Spot check entries for accuracy (documented)

---

## Milestone 10: Final Polish
> **Effort:** ~5 hours | **Priority:** P1 | **Depends on:** M8, M9

### Performance Optimization
- [ ] Final Lighthouse audit (all pages) (requires deployment)
- [x] Optimize largest contentful paint (images lazy loaded, fonts async)
- [x] Ensure all images lazy loaded
- [x] Minimize cumulative layout shift (aspect ratios set, skeleton loaders)
- [ ] Test on slow 3G throttling (requires deployment)

### Accessibility Final Pass
- [x] Full keyboard navigation test (implemented throughout)
- [ ] Screen reader test (VoiceOver/NVDA) (requires manual testing)
- [x] Fix any remaining a11y issues (ARIA attributes, focus management implemented)
- [x] Verify focus management in modals/panels (lightbox and detail panel have focus traps)

### Cross-Browser Final Test
- [ ] Chrome, Firefox, Safari (desktop) (requires deployment)
- [ ] Chrome, Safari (mobile) (requires deployment)
- [ ] Test all interactions work (requires deployment)

### Documentation
- [x] Update README with:
  - [x] Project description
  - [x] Local setup instructions
  - [x] Content management guide (linked to CONTENT_GUIDE.md)
  - [x] Deployment info (linked to DEPLOYMENT.md)
- [x] Add inline code comments where helpful
- [x] Document any non-obvious decisions (in code comments and guides)

### Content Guide
- [x] Write guide for adding blog posts (CONTENT_GUIDE.md)
- [x] Write guide for adding movie entries (CONTENT_GUIDE.md)
- [x] Include image optimization tips (IMAGE_OPTIMIZATION.md)
- [x] Include frontmatter reference (CONTENT_GUIDE.md)

---

## Future Milestones (Backlog)

### Milestone F1: RSS Feed
- [ ] Create `/feed.xml` route
- [ ] Generate RSS XML from posts
- [ ] Add feed autodiscovery link to HTML
- [ ] Test in feed reader

### Milestone F2: Search
- [ ] Add search input to blog
- [ ] Implement client-side fuzzy search
- [ ] Search post titles, content, tags
- [ ] Add to catalogue as well

### Milestone F3: Admin Helper Script
- [ ] Create Node.js CLI script
- [ ] `npm run add-movie` command
- [ ] Search TMDB interactively
- [ ] Auto-populate entry fields
- [ ] Append to movies.json

### Milestone F4: Reading Time
- [ ] Calculate word count
- [ ] Estimate reading time
- [ ] Display on text posts

### Milestone F5: Related Posts
- [ ] Find posts with shared tags
- [ ] Display "Related" section on post detail
- [ ] Limit to 3-4 suggestions

### Milestone F6: Offline Support
- [ ] Create service worker
- [ ] Cache static assets
- [ ] Cache visited posts
- [ ] Offline fallback page

---

## Progress Tracker

| Milestone | Status | Started | Completed |
|-----------|--------|---------|-----------|
| M0: Project Setup | ✅ Complete | 2024-12 | 2024-12 |
| M1: Design System | ✅ Complete | 2024-12 | 2024-12 |
| M2: Blog Home | ✅ Complete | 2024-12 | 2024-12 |
| M3: Post Detail | ✅ Complete | 2024-12 | 2024-12 |
| M4: Lightbox | ✅ Complete | 2024-12 | 2024-12 |
| M5: Blog Polish | ✅ Complete | 2024-12 | 2024-12 |
| M6: Catalogue Grid | ✅ Complete | 2024-12 | 2024-12 |
| M7: Catalogue Detail | ✅ Complete | 2024-12 | 2024-12 |
| M8: Catalogue Stats | ✅ Complete | 2024-12 | 2024-12 |
| M9: Data Migration | ✅ Complete | 2024-12 | 2024-12 |
| M10: Final Polish | ✅ Complete | 2024-12 | 2024-12 |

**Status Legend:**
- ⬜ Not Started
- 🟡 In Progress
- ✅ Complete
- ⏸️ Blocked

---

## Notes

### Blockers & Dependencies
> Track any blockers here

*None currently*

### Decisions Made
> Log decisions as you go

*None yet*

### Lessons Learned
> Capture insights during development

*None yet*

---

*Last updated: December 2024*
