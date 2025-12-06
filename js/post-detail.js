/* ============================================
   丸 (Maru) - Post Detail Module
   Handles post detail page rendering
   ============================================ */

import { fetchJSON, formatDate, $, createElement } from './utils.js';
import { parseFrontmatter, parseAndSanitize } from './markdown.js';
import Router from './router.js';
import Lightbox from './lightbox.js';

const PostDetailModule = {
  state: {
    post: null,
    isLoading: false,
    error: null
  },

  /**
   * Initialize the post detail module
   */
  async init() {
    // Check if we're on the post detail page
    if (!window.location.pathname.startsWith('/post/')) {
      return;
    }

    try {
      this.showLoading();
      const slug = Router.getPostSlug();

      if (!slug) {
        this.showError('Invalid post URL');
        return;
      }

      await this.loadPost(slug);
      this.hideLoading();
    } catch (error) {
      console.error('Failed to initialize post detail:', error);
      this.showError('Failed to load post');
    }
  },

  /**
   * Load post data
   * @param {string} slug - Post slug
   */
  async loadPost(slug) {
    try {
      // First, try to fetch the markdown file
      const response = await fetch(`/content/posts/${slug}.md`);

      if (!response.ok) {
        throw new Error(`Post not found: ${response.status}`);
      }

      const markdownContent = await response.text();
      const { frontmatter, body } = parseFrontmatter(markdownContent);

      this.state.post = {
        ...frontmatter,
        body,
        slug
      };

      this.render();
    } catch (error) {
      console.error('Error loading post:', error);
      throw error;
    }
  },

  /**
   * Render the post detail
   */
  render() {
    const container = $('#post-detail');
    if (!container || !this.state.post) return;

    container.innerHTML = '';
    container.setAttribute('data-type', this.state.post.type || 'text');

    // Header
    const header = this.createPostHeader();
    container.appendChild(header);

    // Body
    const body = this.createPostBody();
    container.appendChild(body);

    // Update page meta
    this.updateMeta();
  },

  /**
   * Create post header element
   * @returns {Element} Header element
   */
  createPostHeader() {
    const header = createElement('header', {
      className: 'post-detail-header'
    });

    const title = createElement('h1', {
      className: 'post-detail-title',
      textContent: this.state.post.title || 'Untitled'
    });

    const meta = createElement('div', {
      className: 'post-detail-meta'
    });

    if (this.state.post.date) {
      const date = createElement('time', {
        className: 'post-detail-date',
        textContent: formatDate(this.state.post.date),
        datetime: this.state.post.date
      });
      meta.appendChild(date);
    }

    if (this.state.post.tags && this.state.post.tags.length > 0) {
      const tagsContainer = createElement('div', {
        className: 'post-detail-tags'
      });

      this.state.post.tags.forEach(tag => {
        const tagElement = createElement('span', {
          className: 'tag',
          textContent: tag
        });
        tagsContainer.appendChild(tagElement);
      });

      meta.appendChild(tagsContainer);
    }

    header.appendChild(title);
    header.appendChild(meta);

    return header;
  },

  /**
   * Create post body element
   * @returns {Element} Body element
   */
  createPostBody() {
    const body = createElement('div', {
      className: 'post-detail-body'
    });

    const postType = this.state.post.type || 'text';

    switch (postType) {
      case 'photo':
        this.renderPhotoPost(body);
        break;
      case 'photoset':
        this.renderPhotosetPost(body);
        break;
      case 'quote':
        this.renderQuotePost(body);
        break;
      case 'text':
      default:
        this.renderTextPost(body);
        break;
    }

    return body;
  },

  /**
   * Render photo post
   * @param {Element} container - Container element
   */
  renderPhotoPost(container) {
    if (this.state.post.images && this.state.post.images.length > 0) {
      const imageContainer = createElement('div', {
        className: 'post-detail-image-container'
      });

      const img = createElement('img', {
        className: 'post-detail-image',
        src: this.state.post.images[0].src,
        alt: this.state.post.images[0].alt || this.state.post.title,
        loading: 'lazy',
        decoding: 'async'
      });

      img.addEventListener('error', () => {
        img.src = '/assets/images/placeholder.jpg';
        img.alt = 'Image unavailable';
      });

      imageContainer.appendChild(img);

      if (this.state.post.images[0].caption) {
        const caption = createElement('p', {
          className: 'post-detail-image-caption',
          textContent: this.state.post.images[0].caption
        });
        imageContainer.appendChild(caption);
      }

      container.appendChild(imageContainer);
    }

    if (this.state.post.body) {
      const content = createElement('div', {
        className: 'post-detail-content',
        innerHTML: parseAndSanitize(this.state.post.body)
      });
      container.appendChild(content);
    }
  },

  /**
   * Render photoset post
   * @param {Element} container - Container element
   */
  renderPhotosetPost(container) {
    if (this.state.post.images && this.state.post.images.length > 0) {
      const photoset = createElement('div', {
        className: 'post-detail-photoset'
      });

      this.state.post.images.forEach(image => {
        const photoItem = createElement('div', {
          className: 'post-detail-photo-item'
        });

        const img = createElement('img', {
          src: image.src,
          alt: image.alt || '',
          loading: 'lazy',
          decoding: 'async'
        });

        img.addEventListener('error', () => {
          img.src = '/assets/images/placeholder.jpg';
          img.alt = 'Image unavailable';
        });

        img.addEventListener('click', () => {
          // Open in lightbox
          if (typeof Lightbox !== 'undefined') {
            const allImages = this.state.post.images.map(img => ({
              src: img.src,
              alt: img.alt || '',
              caption: img.caption || ''
            }));
            const currentIndex = this.state.post.images.findIndex(img => img.src === image.src);
            Lightbox.open(allImages, currentIndex >= 0 ? currentIndex : 0);
          }
        });

        photoItem.appendChild(img);

        if (image.caption) {
          const caption = createElement('p', {
            className: 'post-detail-image-caption',
            textContent: image.caption
          });
          photoItem.appendChild(caption);
        }

        photoset.appendChild(photoItem);
      });

      container.appendChild(photoset);
    }

    if (this.state.post.body) {
      const content = createElement('div', {
        className: 'post-detail-content',
        innerHTML: parseAndSanitize(this.state.post.body)
      });
      container.appendChild(content);
    }
  },

  /**
   * Render quote post
   * @param {Element} container - Container element
   */
  renderQuotePost(container) {
    const quote = createElement('blockquote', {
      className: 'post-detail-quote',
      textContent: this.state.post.body || this.state.post.title || this.state.post.excerpt
    });
    container.appendChild(quote);
  },

  /**
   * Render text post
   * @param {Element} container - Container element
   */
  renderTextPost(container) {
    if (this.state.post.body) {
      const content = createElement('div', {
        className: 'post-detail-content',
        innerHTML: parseAndSanitize(this.state.post.body)
      });
      container.appendChild(content);
    }
  },

  /**
   * Update page meta tags
   */
  updateMeta() {
    if (!this.state.post) return;

    // Update title
    document.title = `${this.state.post.title || 'Post'} — 丸 (Maru)`;

    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription && this.state.post.excerpt) {
      metaDescription.setAttribute('content', this.state.post.excerpt);
    }

    // Update Open Graph
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', this.state.post.title || '丸 (Maru)');
    }

    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription && this.state.post.excerpt) {
      ogDescription.setAttribute('content', this.state.post.excerpt);
    }

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) {
      ogUrl.setAttribute('content', `${window.location.origin}/post/${this.state.post.slug}`);
    }

    // Update Twitter card
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) {
      twitterTitle.setAttribute('content', this.state.post.title || '丸 (Maru)');
    }

    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    if (twitterDescription && this.state.post.excerpt) {
      twitterDescription.setAttribute('content', this.state.post.excerpt);
    }

    // Update OG image if thumbnail exists
    if (this.state.post.thumbnail) {
      const ogImage = document.querySelector('meta[property="og:image"]');
      if (!ogImage) {
        const meta = createElement('meta', {
          property: 'og:image',
          content: `${window.location.origin}${this.state.post.thumbnail}`
        });
        document.head.appendChild(meta);
      } else {
        ogImage.setAttribute('content', `${window.location.origin}${this.state.post.thumbnail}`);
      }
    }
  },

  /**
   * Show loading state
   */
  showLoading() {
    const loading = $('#loading-state');
    const error = $('#error-state');
    const detail = $('#post-detail');

    if (loading) loading.style.display = 'flex';
    if (error) error.style.display = 'none';
    if (detail) detail.innerHTML = '';
  },

  /**
   * Hide loading state
   */
  hideLoading() {
    const loading = $('#loading-state');
    if (loading) loading.style.display = 'none';
  },

  /**
   * Show error state
   * @param {string} message - Error message
   */
  showError(message) {
    const error = $('#error-state');
    const loading = $('#loading-state');
    const detail = $('#post-detail');

    if (loading) loading.style.display = 'none';
    if (error) {
      error.style.display = 'flex';
      const errorMessage = error.querySelector('p');
      if (errorMessage) {
        errorMessage.textContent = message || 'The post you\'re looking for doesn\'t exist.';
      }
    }
    if (detail) detail.innerHTML = '';
  }
};

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Mobile nav toggle
    const navToggle = $('.nav-toggle');
    const navLinks = $('.nav-links');

    if (navToggle && navLinks) {
      navToggle.addEventListener('click', () => {
        const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
        navToggle.setAttribute('aria-expanded', !isExpanded);
        navLinks.classList.toggle('open');
      });
    }
  }
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    PostDetailModule.init();
    PostDetailModule.bindEvents();
  });
} else {
  PostDetailModule.init();
  PostDetailModule.bindEvents();
}

// Handle route changes
window.addEventListener('routechange', () => {
  PostDetailModule.init();
});

export default PostDetailModule;

