# Image Optimization Guide

## Overview
This guide explains how to optimize images for the 丸 (Maru) blog to ensure fast loading times and good performance.

## Image Requirements

### Gallery Thumbnails
- **Size**: 600px width (maintain aspect ratio)
- **Format**: WebP (with JPEG fallback)
- **Quality**: 80-85%
- **Location**: `/assets/images/{post-slug}/thumb.jpg` or `thumb.webp`

### Post Images
- **Size**: Max 1920px width (maintain aspect ratio)
- **Format**: WebP (with JPEG fallback)
- **Quality**: 85-90%
- **Location**: `/assets/images/{post-slug}/01.jpg`, `02.jpg`, etc.

### Photoset Images
- **Size**: Max 1920px width
- **Format**: WebP (with JPEG fallback)
- **Quality**: 85-90%
- **Location**: `/assets/images/{post-slug}/01.jpg`, `02.jpg`, etc.

## Optimization Tools

### Online Tools
- **[Squoosh](https://squoosh.app)** - Recommended free tool by Google
  - Drag and drop images
  - Choose WebP format
  - Adjust quality slider
  - Download optimized images

### Command Line (ImageMagick)

#### Install ImageMagick
```bash
# macOS
brew install imagemagick

# Windows
# Download from https://imagemagick.org/script/download.php

# Linux
sudo apt install imagemagick
```

#### Convert to WebP
```bash
# Single image
magick input.jpg -resize 1920x -quality 85 output.webp

# Create thumbnail
magick input.jpg -resize 600x -quality 80 thumb.webp

# Batch convert (all JPGs in directory)
for file in *.jpg; do
  magick "$file" -resize 1920x -quality 85 "${file%.jpg}.webp"
done
```

#### Resize Images
```bash
# Resize to max 1920px width (maintain aspect ratio)
magick input.jpg -resize 1920x -quality 85 output.jpg

# Create thumbnail (600px width)
magick input.jpg -resize 600x -quality 80 thumb.jpg
```

## Workflow

### Adding a New Post with Images

1. **Prepare Images**
   ```bash
   # Create directory for post images
   mkdir -p assets/images/my-post-slug

   # Copy original images
   cp ~/photos/*.jpg assets/images/my-post-slug/

   # Optimize images (using ImageMagick)
   cd assets/images/my-post-slug
   for file in *.jpg; do
     # Full size (max 1920px)
     magick "$file" -resize 1920x -quality 85 "${file}"

     # Create WebP version
     magick "$file" -quality 85 "${file%.jpg}.webp"
   done

   # Create thumbnail
   magick 01.jpg -resize 600x -quality 80 thumb.jpg
   magick 01.jpg -resize 600x -quality 80 thumb.webp
   ```

2. **Update Post Markdown**
   ```markdown
   ---
   slug: my-post-slug
   title: My Post
   thumbnail: /assets/images/my-post-slug/thumb.jpg
   images:
     - src: /assets/images/my-post-slug/01.jpg
       alt: Description
   ---
   ```

3. **Update Manifest**
   Add entry to `content/posts/index.json`

## Best Practices

1. **Always optimize before uploading**
   - Don't upload full-resolution camera images
   - Resize to appropriate dimensions first

2. **Use WebP when possible**
   - Better compression than JPEG
   - Supported by all modern browsers
   - Provide JPEG fallback for older browsers

3. **Lazy loading is already implemented**
   - Images below the fold use `loading="lazy"`
   - No additional code needed

4. **Use appropriate image sizes**
   - Thumbnails: 600px width
   - Full images: 1920px width max
   - Don't use larger images than needed

5. **Optimize file names**
   - Use descriptive names: `tokyo-shibuya-01.jpg`
   - Avoid spaces and special characters
   - Use lowercase with hyphens

## File Size Targets

- **Thumbnails**: < 100KB
- **Full images**: < 500KB
- **Photoset images**: < 500KB each

## Browser Support

- **WebP**: Chrome, Firefox, Safari 14+, Edge
- **JPEG fallback**: All browsers (used automatically if WebP not supported)

## Notes

- The blog automatically uses lazy loading for images
- Images are loaded asynchronously to prevent blocking
- Placeholder images will show if an image fails to load

