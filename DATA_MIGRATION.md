# Data Migration Guide

## Overview

This guide explains how to import existing movie/TV data into the 丸 (Maru) catalogue system.

## Data Schema

All entries must follow this structure in `data/movies.json`:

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
      "review": "A mind-bending exploration...",
      "tags": ["thriller", "drama", "psychological"]
    }
  ]
}
```

## Required Fields

### Mandatory Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `id` | string | Unique identifier | `"movie-550"` |
| `tmdbId` | number | TMDB movie/TV ID | `550` |
| `type` | string | `"movie"` or `"tv"` | `"movie"` |
| `title` | string | Entry title | `"Fight Club"` |
| `year` | number | Release year | `1999` |
| `posterPath` | string | TMDB poster path | `"/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg"` |
| `rating` | number | Rating (0.5-5.0) | `4.5` |
| `watchedDate` | string | ISO date (YYYY-MM-DD) | `"2024-12-15"` |

### Optional Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `review` | string | Review text | `"A mind-bending exploration..."` |
| `tags` | array | Genre/tag array | `["thriller", "drama"]` |

## Finding TMDB IDs

1. Go to [themoviedb.org](https://themoviedb.org)
2. Search for the movie or TV show
3. The ID is in the URL: `themoviedb.org/movie/550` → ID is `550`
4. For TV shows: `themoviedb.org/tv/1396` → ID is `1396`

## Getting Poster Paths

1. Visit the movie/TV page on TMDB
2. Right-click on the poster image
3. Copy image URL
4. Extract the path: `https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg` → `/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg`

Or use the TMDB API (optional):
```bash
curl "https://api.themoviedb.org/3/movie/550?api_key=YOUR_KEY" | jq .poster_path
```

## Import Process

### Step 1: Export from Current Source

If you have data in another format (CSV, spreadsheet, etc.):

1. Export to JSON or CSV
2. Map fields to the schema above
3. Convert to the required format

### Step 2: Validate Data

Use this validation checklist:

- [ ] All entries have unique `id` values
- [ ] All `tmdbId` values are valid numbers
- [ ] All `type` values are either `"movie"` or `"tv"`
- [ ] All `title` values are non-empty strings
- [ ] All `year` values are valid years (1900-2100)
- [ ] All `posterPath` values start with `/`
- [ ] All `rating` values are between 0.5 and 5.0
- [ ] All `watchedDate` values are in ISO format (YYYY-MM-DD)
- [ ] No duplicate entries

### Step 3: Data Cleanup

#### Remove Duplicates

```javascript
// Example: Remove duplicates by tmdbId
const unique = entries.filter((entry, index, self) =>
  index === self.findIndex(e => e.tmdbId === entry.tmdbId)
);
```

#### Fix Missing Poster Paths

If a poster path is missing:
1. Find the entry on TMDB
2. Get the poster path
3. Update the entry

#### Standardize Date Formats

Ensure all dates are in ISO format (YYYY-MM-DD):
- ✅ `"2024-12-15"`
- ❌ `"12/15/2024"`
- ❌ `"December 15, 2024"`

#### Add Reviews

If reviews are missing:
- Leave as `null` or empty string
- Or add short review text

### Step 4: Add to movies.json

1. Open `data/movies.json`
2. Add entries to the `entries` array
3. Maintain JSON syntax (commas, brackets)
4. Sort by `watchedDate` if desired (newest first)

### Step 5: Verify

1. **Load catalogue**: Open `/catalogue.html` and verify entries appear
2. **Check posters**: Verify all poster images load correctly
3. **Test stats**: Open `/catalogue-stats.html` and verify statistics calculate correctly
4. **Spot check**: Randomly check a few entries for accuracy

## Validation Script

You can use this JavaScript snippet to validate your data:

```javascript
function validateEntry(entry) {
  const errors = [];

  if (!entry.id || typeof entry.id !== 'string') {
    errors.push('Missing or invalid id');
  }

  if (!entry.tmdbId || typeof entry.tmdbId !== 'number') {
    errors.push('Missing or invalid tmdbId');
  }

  if (!['movie', 'tv'].includes(entry.type)) {
    errors.push('Invalid type (must be "movie" or "tv")');
  }

  if (!entry.title || typeof entry.title !== 'string') {
    errors.push('Missing or invalid title');
  }

  if (!entry.year || typeof entry.year !== 'number' || entry.year < 1900 || entry.year > 2100) {
    errors.push('Missing or invalid year');
  }

  if (!entry.posterPath || !entry.posterPath.startsWith('/')) {
    errors.push('Missing or invalid posterPath');
  }

  if (typeof entry.rating !== 'number' || entry.rating < 0.5 || entry.rating > 5.0) {
    errors.push('Invalid rating (must be 0.5-5.0)');
  }

  if (!entry.watchedDate || !/^\d{4}-\d{2}-\d{2}$/.test(entry.watchedDate)) {
    errors.push('Invalid watchedDate (must be YYYY-MM-DD)');
  }

  return errors;
}

// Validate all entries
const data = JSON.parse(fs.readFileSync('data/movies.json', 'utf8'));
data.entries.forEach((entry, index) => {
  const errors = validateEntry(entry);
  if (errors.length > 0) {
    console.error(`Entry ${index} (${entry.id}):`, errors);
  }
});
```

## Common Issues

### Issue: Posters Not Loading

**Solution**:
- Verify `posterPath` starts with `/`
- Check TMDB image URL format: `https://image.tmdb.org/t/p/w342{posterPath}`
- Test the URL directly in browser

### Issue: Statistics Not Calculating

**Solution**:
- Verify all required fields are present
- Check date formats are correct (YYYY-MM-DD)
- Ensure ratings are numbers, not strings

### Issue: Duplicate Entries

**Solution**:
- Use unique `id` values
- Check for duplicate `tmdbId` values
- Remove duplicates before importing

## Tips

1. **Start Small**: Import 10-20 entries first to test
2. **Backup**: Always backup `movies.json` before making changes
3. **Validate**: Use the validation script before committing
4. **Test**: Verify everything works after importing
5. **Incremental**: Add entries in batches rather than all at once

## Example: Converting from CSV

If you have data in CSV format:

```csv
Title,Year,Rating,Type,TMDB ID,Watched Date
Fight Club,1999,4.5,Movie,550,2024-12-15
```

Convert to JSON:

```json
{
  "id": "movie-550",
  "tmdbId": 550,
  "type": "movie",
  "title": "Fight Club",
  "year": 1999,
  "posterPath": "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
  "rating": 4.5,
  "watchedDate": "2024-12-15",
  "review": "",
  "tags": []
}
```

You can use online CSV to JSON converters or write a simple script to automate this.

---

*For questions or issues, refer to the main README.md or check the code comments in `js/catalogue.js`.*

