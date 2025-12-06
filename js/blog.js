/* ============================================
   丸 (Maru) - Blog Module
   Blog gallery, filtering, and rendering
   ============================================ */

import { fetchJSON, formatDate, $, $$, getURLParam, setURLParam, clearURLParams, createElement } from './utils.js';

const BlogModule = {
  state: {
    posts: [],
    filteredPosts: [],
    currentTag: null,
    currentPage: 1,
    postsPerPage: 12,
    isLoading: false,
    allTags: []
  },

  /**
   * Initialize the blog module
   */
  async init() {
    try {
      this.showLoading();
      await this.fetchPosts();
      this.extractTags();
      this.readTagFromURL();
      this.render();
      this.bindEvents();
      this.hideLoading();
    } catch (error) {
      console.error('Failed to initialize blog:', error);
      this.showError('Failed to load posts. Please refresh the page.');
    }
  },

  /**
   * Fetch posts from index.json
   */
  async fetchPosts() {
    try {
      const data = await fetchJSON('/content/posts/index.json');
      // Sort posts by date (newest first)
      this.state.posts = data.posts.sort((a, b) => {
        return new Date(b.date) - new Date(a.date);
      });
      this.state.filteredPosts = [...this.state.posts];
    } catch (error) {
      console.error('Error fetching posts:', error);
      this.state.posts = [];
      this.state.filteredPosts = [];
      throw error;
    }
  },

  /**
   * Extract all unique tags from posts
   */
  extractTags() {
    const tagSet = new Set();
    this.state.posts.forEach(post => {
      if (post.tags && Array.isArray(post.tags)) {
        post.tags.forEach(tag => tagSet.add(tag));
      }
    });
    this.state.allTags = Array.from(tagSet).sort();
  },

  /**
   * Read tag filter from URL
   */
  readTagFromURL() {
    const tag = getURLParam('tag');
    if (tag) {
      this.state.currentTag = tag;
      this.filterByTag(tag);
    }
  },

  /**
   * Filter posts by tag
   * @param {string} tag - Tag to filter by
   */
  filterByTag(tag) {
    if (!tag) {
      this.state.currentTag = null;
      this.state.filteredPosts = [...this.state.posts];
      this.state.currentPage = 1;
      clearURLParams();
    } else {
      this.state.currentTag = tag;
      this.state.filteredPosts = this.state.posts.filter(post => {
        return post.tags && post.tags.includes(tag);
      });
      this.state.currentPage = 1;
      setURLParam('tag', tag);
    }
    this.render();
  },

  /**
   * Get posts for current page
   */
  getCurrentPagePosts() {
    const start = (this.state.currentPage - 1) * this.state.postsPerPage;
    const end = start + this.state.postsPerPage;
    return this.state.filteredPosts.slice(0, end);
  },

  /**
   * Check if there are more posts to load
   */
  hasMorePosts() {
    return this.getCurrentPagePosts().length < this.state.filteredPosts.length;
  },

  /**
   * Load more posts
   */
  loadMore() {
    if (this.hasMorePosts()) {
      this.state.currentPage++;
      this.render();
    }
  },

  /**
   * Render the blog gallery
   */
  render() {
    this.renderTags();
    this.renderGallery();
    this.renderLoadMore();
  },

  /**
   * Render tag filter list
   */
  renderTags() {
    const tagList = $('#tag-list');
    if (!tagList) return;

    tagList.innerHTML = '';

    this.state.allTags.forEach(tag => {
      const tagElement = createElement('button', {
        className: `tag ${this.state.currentTag === tag ? 'tag-active' : ''}`,
        'data-tag': tag,
        role: 'listitem',
        'aria-pressed': this.state.currentTag === tag ? 'true' : 'false'
      }, tag);

      tagElement.addEventListener('click', () => {
        if (this.state.currentTag === tag) {
          this.filterByTag(null);
        } else {
          this.filterByTag(tag);
        }
      });

      tagList.appendChild(tagElement);
    });

    // Show/hide clear filter button
    const clearFilterBtn = $('#clear-filter');
    if (clearFilterBtn) {
      clearFilterBtn.style.display = this.state.currentTag ? 'inline-flex' : 'none';
    }
  },

  /**
   * Render the gallery grid
   */
  renderGallery() {
    const gallery = $('#gallery-grid');
    if (!gallery) return;

    const postsToShow = this.getCurrentPagePosts();

    if (postsToShow.length === 0) {
      this.showEmptyState();
      gallery.innerHTML = '';
      return;
    }

    this.hideEmptyState();
    gallery.innerHTML = '';

    postsToShow.forEach(post => {
      const card = this.createPostCard(post);
      gallery.appendChild(card);
    });
  },

  /**
   * Create a post card element
   * @param {Object} post - Post data
   * @returns {Element} Post card element
   */
  createPostCard(post) {
    const card = createElement('article', {
      className: 'post-card',
      'data-type': post.type || 'text',
      'data-slug': post.slug,
      role: 'listitem',
      tabIndex: '0'
    });

    // Image container
    if (post.thumbnail && post.type !== 'text' && post.type !== 'quote') {
      const imageContainer = createElement('div', {
        className: 'post-card-image-container'
      });

      const img = createElement('img', {
        className: 'post-card-image',
        src: post.thumbnail,
        alt: post.title || 'Post image',
        loading: 'lazy',
        decoding: 'async'
      });

      // Handle image load error
      img.addEventListener('error', () => {
        img.src = '/assets/images/placeholder.jpg';
        img.alt = 'Image unavailable';
      });

      imageContainer.appendChild(img);

      // Overlay with title and date
      const overlay = createElement('div', {
        className: 'post-card-overlay'
      });

      const overlayTitle = createElement('h3', {
        className: 'post-card-title',
        textContent: post.title
      });

      const overlayDate = createElement('p', {
        className: 'post-card-date',
        textContent: formatDate(post.date)
      });

      overlay.appendChild(overlayTitle);
      overlay.appendChild(overlayDate);
      imageContainer.appendChild(overlay);
      card.appendChild(imageContainer);
    }

    // Content container
    const content = createElement('div', {
      className: 'post-card-content'
    });

    if (post.type === 'quote') {
      const quote = createElement('blockquote', {
        className: 'post-card-quote',
        textContent: post.excerpt || post.title
      });
      content.appendChild(quote);
    } else {
      const title = createElement('h3', {
        className: 'post-card-title',
        textContent: post.title
      });
      content.appendChild(title);

      const date = createElement('p', {
        className: 'post-card-date',
        textContent: formatDate(post.date)
      });
      content.appendChild(date);

      if (post.type === 'text' && post.excerpt) {
        const excerpt = createElement('p', {
          className: 'post-card-excerpt',
          textContent: post.excerpt
        });
        content.appendChild(excerpt);
      }
    }

    // Tags
    if (post.tags && post.tags.length > 0) {
      const tagsContainer = createElement('div', {
        className: 'post-card-tags'
      });

      post.tags.slice(0, 3).forEach(tag => {
        const tagElement = createElement('span', {
          className: 'post-card-tag',
          textContent: tag
        });
        tagsContainer.appendChild(tagElement);
      });

      if (post.tags.length > 3) {
        const moreTag = createElement('span', {
          className: 'post-card-tag',
          textContent: `+${post.tags.length - 3}`
        });
        tagsContainer.appendChild(moreTag);
      }

      content.appendChild(tagsContainer);
    }

    card.appendChild(content);

    // Click handler
    card.addEventListener('click', () => {
      this.navigateToPost(post.slug);
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.navigateToPost(post.slug);
      }
    });

    return card;
  },

  /**
   * Navigate to post detail page
   * @param {string} slug - Post slug
   */
  navigateToPost(slug) {
    window.location.href = `/post/${slug}`;
  },

  /**
   * Render load more button
   */
  renderLoadMore() {
    const container = $('#load-more-container');
    const button = $('#load-more-btn');

    if (!container || !button) return;

    if (this.hasMorePosts()) {
      container.style.display = 'flex';
    } else {
      container.style.display = 'none';
    }
  },

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Clear filter button
    const clearFilterBtn = $('#clear-filter');
    if (clearFilterBtn) {
      clearFilterBtn.addEventListener('click', () => {
        this.filterByTag(null);
      });
    }

    // Load more button
    const loadMoreBtn = $('#load-more-btn');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        this.loadMore();
      });
    }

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
  },

  /**
   * Show loading state
   */
  showLoading() {
    const loading = $('#loading-state');
    const gallery = $('#gallery-grid');
    const empty = $('#empty-state');

    if (loading) loading.style.display = 'flex';
    if (gallery) gallery.innerHTML = '';
    if (empty) empty.style.display = 'none';
  },

  /**
   * Hide loading state
   */
  hideLoading() {
    const loading = $('#loading-state');
    if (loading) loading.style.display = 'none';
  },

  /**
   * Show empty state
   */
  showEmptyState() {
    const empty = $('#empty-state');
    if (empty) empty.style.display = 'flex';
  },

  /**
   * Hide empty state
   */
  hideEmptyState() {
    const empty = $('#empty-state');
    if (empty) empty.style.display = 'none';
  },

  /**
   * Show error message
   * @param {string} message - Error message
   */
  showError(message) {
    const gallery = $('#gallery-grid');
    if (gallery) {
      gallery.innerHTML = `
        <div class="empty-state">
          <p class="text-secondary">${message}</p>
        </div>
      `;
    }
    this.hideLoading();
  }
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    BlogModule.init();
  });
} else {
  BlogModule.init();
}

export default BlogModule;

