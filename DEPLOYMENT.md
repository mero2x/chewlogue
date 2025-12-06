# Deployment Guide

## Pre-Deployment Checklist

### Image Optimization
- [ ] Optimize all images to max 1920px width
- [ ] Convert images to WebP format (with JPEG fallback)
- [ ] Create thumbnails (600px) for gallery cards
- [ ] Use appropriate image formats (WebP for photos, SVG for icons)

**Recommended tools:**
- [Squoosh](https://squoosh.app) - Online image optimizer
- ImageMagick: `magick input.jpg -resize 1920x -quality 80 output.webp`

### Performance Verification
- [ ] Run Lighthouse audit (target: ≥95 all categories)
- [ ] Verify FCP < 1.0s
- [ ] Verify LCP < 2.0s
- [ ] Verify CLS < 0.1
- [ ] Check total JS size < 30KB
- [ ] Check total CSS size < 20KB

### Accessibility Check
- [ ] Run Lighthouse accessibility audit
- [ ] Verify color contrast ratios (4.5:1 for text, 3:1 for large text)
- [ ] Test keyboard navigation
- [ ] Test with screen reader (VoiceOver/NVDA)
- [ ] Verify all images have alt text
- [ ] Check heading hierarchy

### SEO Verification
- [ ] Verify meta descriptions on all pages
- [ ] Check Open Graph tags
- [ ] Verify Twitter card tags
- [ ] Test social sharing previews
- [ ] Verify canonical URLs
- [ ] Check favicon displays correctly

## Vercel Deployment

### Initial Setup
1. Push code to GitHub repository
2. Connect repository to Vercel
3. Configure build settings (none needed - static site)
4. Deploy

### Environment Variables
No environment variables needed for this project.

### Custom Domain (Optional)
1. Go to Vercel project settings
2. Add custom domain
3. Configure DNS records as instructed

### Post-Deployment Verification
- [ ] Test homepage loads correctly
- [ ] Test post detail pages load
- [ ] Verify images load
- [ ] Test tag filtering
- [ ] Test lightbox functionality
- [ ] Verify mobile navigation works
- [ ] Test direct post URLs (e.g., `/post/tokyo-nights`)
- [ ] Check social sharing previews

## Performance Monitoring

### Lighthouse Scores
Run Lighthouse audit after deployment:
```bash
# In Chrome DevTools
# Lighthouse tab → Generate report
```

Target scores:
- Performance: ≥95
- Accessibility: ≥95
- Best Practices: ≥95
- SEO: ≥95

### Core Web Vitals
Monitor via:
- Google Search Console
- Vercel Analytics (if enabled)
- Real User Monitoring (RUM) tools

## Troubleshooting

### Images Not Loading
- Check image paths are correct
- Verify images are committed to repository
- Check Vercel build logs for errors

### Routes Not Working
- Verify `vercel.json` rewrites are correct
- Check that HTML files exist
- Test direct URL access

### Fonts Not Loading
- Verify Google Fonts link is correct
- Check network tab for font requests
- Ensure fallback fonts are working

## Rollback Procedure
If deployment has issues:
1. Go to Vercel dashboard
2. Navigate to Deployments
3. Find previous working deployment
4. Click "..." → "Promote to Production"

