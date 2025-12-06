# Content Management Guide

## Overview

This guide explains how to add and manage content in 丸 (Maru) - both blog posts and movie/TV catalogue entries.

---

## Blog Posts

### Adding a New Blog Post

#### Step 1: Create Image Directory

```bash
mkdir -p assets/images/my-post-slug
```

#### Step 2: Add Images

1. Optimize images (see `IMAGE_OPTIMIZATION.md`)
2. Add images to the directory:
   - `thumb.jpg` - Thumbnail (600px width)
   - `01.jpg`, `02.jpg`, etc. - Post images (max 1920px width)

#### Step 3: Create Markdown File

Create a new file in `content/posts/`:

**File**: `content/posts/my-post-slug.md`

```markdown
---
slug: my-post-slug
title: My Post Title
date: 2024-12-15
type: photoset
thumbnail: /assets/images/my-post-slug/thumb.jpg
images:
  - src: /assets/images/my-post-slug/01.jpg
    alt: Description of first image
    caption: Optional caption text
  - src: /assets/images/my-post-slug/02.jpg
    alt: Description of second image
tags: [photography, travel, japan]
---

Your post content in Markdown format here.

You can use **bold**, *italic*, and [links](https://example.com).

## Headings

- Bullet points
- More points

> Blockquotes work too!
```

#### Step 4: Update Manifest

Add entry to `content/posts/index.json`:

```json
{
  "posts": [
    {
      "slug": "my-post-slug",
      "title": "My Post Title",
      "date": "2024-12-15",
      "type": "photoset",
      "thumbnail": "/assets/images/my-post-slug/thumb.jpg",
      "tags": ["photography", "travel", "japan"],
      "excerpt": "Brief description for gallery view..."
    }
  ]
}
```

**Important**:
- Add new posts at the **beginning** of the array (newest first)
- Keep the array sorted by date (newest first)

### Post Types

#### Photo (Single Image)

```yaml
type: photo
images:
  - src: /assets/images/post/01.jpg
    alt: Image description
    caption: Optional caption
```

#### Photoset (Multiple Images)

```yaml
type: photoset
images:
  - src: /assets/images/post/01.jpg
    alt: First image
  - src: /assets/images/post/02.jpg
    alt: Second image
```

#### Text (No Images)

```yaml
type: text
thumbnail: null
```

#### Quote

```yaml
type: quote
thumbnail: null
```

The body content becomes the quote text.

### Frontmatter Reference

| Field | Required | Type | Description |
|-------|----------|------|-------------|
| `slug` | Yes | string | URL-friendly identifier |
| `title` | Yes | string | Post title |
| `date` | Yes | string | ISO date (YYYY-MM-DD) |
| `type` | Yes | string | `photo`, `photoset`, `text`, or `quote` |
| `thumbnail` | No | string | Thumbnail image path |
| `images` | No | array | Array of image objects |
| `tags` | No | array | Array of tag strings |
| `excerpt` | No | string | Brief description for gallery |

### Image Object Structure

```yaml
images:
  - src: /path/to/image.jpg    # Required
    alt: Image description      # Required
    caption: Optional caption    # Optional
```

---

## Movie/TV Catalogue

### Adding a New Entry

#### Step 1: Find TMDB ID

1. Go to [themoviedb.org](https://themoviedb.org)
2. Search for the movie or TV show
3. Copy the ID from the URL:
   - Movie: `themoviedb.org/movie/550` → ID is `550`
   - TV: `themoviedb.org/tv/1396` → ID is `1396`

#### Step 2: Get Poster Path

1. On the TMDB page, right-click the poster
2. Copy image URL
3. Extract the path:
   - URL: `https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg`
   - Path: `/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg`

#### Step 3: Add to movies.json

Open `data/movies.json` and add entry:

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
      "watchedDate": "2024-12-15",
      "review": "A mind-bending exploration of consumerism and identity.",
      "tags": ["thriller", "drama", "psychological"]
    }
  ]
}
```

**Important**:
- Use unique `id` values (format: `{type}-{tmdbId}`)
- Add entries at the **beginning** of the array (newest first)
- Keep dates in ISO format (YYYY-MM-DD)

### Entry Schema

| Field | Required | Type | Description |
|-------|----------|------|-------------|
| `id` | Yes | string | Unique identifier |
| `tmdbId` | Yes | number | TMDB movie/TV ID |
| `type` | Yes | string | `"movie"` or `"tv"` |
| `title` | Yes | string | Entry title |
| `year` | Yes | number | Release year |
| `posterPath` | Yes | string | TMDB poster path (starts with `/`) |
| `rating` | Yes | number | Rating 0.5-5.0 |
| `watchedDate` | Yes | string | ISO date (YYYY-MM-DD) |
| `review` | No | string | Review text |
| `tags` | No | array | Genre/tag array |

### Rating System

Ratings use a 0.5-5.0 scale:
- 0.5 - 1.0: Poor
- 1.5 - 2.0: Below Average
- 2.5 - 3.0: Average
- 3.5 - 4.0: Good
- 4.5 - 5.0: Excellent

Use half-star increments (0.5, 1.0, 1.5, etc.)

---

## Image Optimization

See `IMAGE_OPTIMIZATION.md` for detailed image optimization instructions.

### Quick Reference

**Thumbnails**:
- Size: 600px width
- Format: WebP (with JPEG fallback)
- Quality: 80%

**Post Images**:
- Size: Max 1920px width
- Format: WebP (with JPEG fallback)
- Quality: 85-90%

**Tools**:
- [Squoosh](https://squoosh.app) - Online optimizer
- ImageMagick - Command line tool

---

## Best Practices

### Blog Posts

1. **Use descriptive slugs**: `tokyo-nights` not `post-1`
2. **Add meaningful alt text**: Describe images for accessibility
3. **Use tags consistently**: Reuse existing tags when possible
4. **Write good excerpts**: Help users understand the post
5. **Optimize images**: Always optimize before uploading

### Catalogue Entries

1. **Verify TMDB IDs**: Double-check IDs are correct
2. **Use consistent tags**: Reuse genre tags for better stats
3. **Write thoughtful reviews**: Even short reviews add value
4. **Keep dates accurate**: Use actual watch dates
5. **Rate consistently**: Use the same rating criteria

### General

1. **Test locally**: Always test changes locally before committing
2. **Backup data**: Keep backups of JSON files
3. **Validate JSON**: Use a JSON validator before committing
4. **Commit often**: Small, focused commits are better
5. **Document changes**: Add notes for non-obvious decisions

---

## Troubleshooting

### Post Not Appearing

- Check `index.json` includes the entry
- Verify slug matches filename
- Check date format (YYYY-MM-DD)
- Ensure JSON is valid

### Image Not Loading

- Verify image path is correct
- Check image exists in assets folder
- Ensure path starts with `/`
- Check file permissions

### Entry Not Showing

- Verify JSON syntax is valid
- Check all required fields are present
- Ensure `id` is unique
- Verify `tmdbId` is correct

### Statistics Not Updating

- Clear browser cache
- Verify date formats are correct
- Check ratings are numbers (not strings)
- Ensure all entries have required fields

---

## Quick Commands

### Create New Post

```bash
# 1. Create directory
mkdir -p assets/images/my-post-slug

# 2. Add images (optimize first!)

# 3. Create markdown file
touch content/posts/my-post-slug.md

# 4. Edit file and add to index.json
```

### Add Movie Entry

```bash
# 1. Find TMDB ID and poster path
# 2. Edit data/movies.json
# 3. Add entry to entries array
```

### Validate JSON

```bash
# Using Node.js
node -e "JSON.parse(require('fs').readFileSync('data/movies.json'))"

# Using Python
python -m json.tool data/movies.json
```

---

*For more details, see `IMAGE_OPTIMIZATION.md` and `DATA_MIGRATION.md`.*

