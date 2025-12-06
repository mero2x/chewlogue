/* ============================================
   丸 (Maru) - Catalogue Module
   Movie/TV catalogue grid, filtering, sorting
   ============================================ */

import { fetchJSON, formatDate, $, $$, getURLParam, setURLParam, createElement } from './utils.js';
import Router from './router.js';

const CatalogueModule = {
  state: {
    entries: [],
    filteredEntries: [],
    activeType: 'all',
    sortBy: 'date-desc',
    selectedEntry: null
  },

  /**
   * Initialize the catalogue module
   */
  async init() {
    try {
      this.showLoading();
      await this.fetchEntries();
      this.readFiltersFromURL();
      this.applyFilters();
      this.render();
      this.bindEvents();
      this.hideLoading();
    } catch (error) {
      console.error('Failed to initialize catalogue:', error);
      this.showError('Failed to load catalogue. Please refresh the page.');
    }
  },

  /**
   * Fetch entries from movies.json
   */
  async fetchEntries() {
    try {
      const data = await fetchJSON('/data/movies.json');
      this.state.entries = data.entries;
      this.state.filteredEntries = [...this.state.entries];
    } catch (error) {
      console.error('Error fetching entries:', error);
      this.state.entries = [];
      this.state.filteredEntries = [];
      throw error;
    }
  },

  /**
   * Read filter and sort from URL
   */
  readFiltersFromURL() {
    const type = getURLParam('type');
    const sort = getURLParam('sort');

    if (type && ['all', 'movie', 'tv'].includes(type)) {
      this.state.activeType = type;
    }

    if (sort) {
      this.state.sortBy = sort;
    }
  },

  /**
   * Apply filters and sorting
   */
  applyFilters() {
    // Filter by type
    if (this.state.activeType === 'all') {
      this.state.filteredEntries = [...this.state.entries];
    } else {
      this.state.filteredEntries = this.state.entries.filter(
        entry => entry.type === this.state.activeType
      );
    }

    // Sort entries
    this.sortEntries();
  },

  /**
   * Sort entries based on current sortBy value
   */
  sortEntries() {
    const [field, direction] = this.state.sortBy.split('-');
    const isAsc = direction === 'asc';

    this.state.filteredEntries.sort((a, b) => {
      let comparison = 0;

      switch (field) {
        case 'date':
          comparison = new Date(a.watchedDate) - new Date(b.watchedDate);
          break;
        case 'rating':
          comparison = a.rating - b.rating;
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        default:
          return 0;
      }

      return isAsc ? comparison : -comparison;
    });
  },

  /**
   * Render the catalogue
   */
  render() {
    this.renderFilters();
    this.renderSort();
    this.renderGrid();
  },

  /**
   * Render type filter buttons
   */
  renderFilters() {
    const buttons = $$('.type-filter-btn');
    buttons.forEach(btn => {
      const type = btn.getAttribute('data-type');
      const isActive = this.state.activeType === type;
      btn.setAttribute('aria-pressed', isActive);
    });
  },

  /**
   * Render sort dropdown
   */
  renderSort() {
    const sortSelect = $('#sort-select');
    if (sortSelect) {
      sortSelect.value = this.state.sortBy;
    }
  },

  /**
   * Render the poster grid
   */
  renderGrid() {
    const grid = $('#poster-grid');
    if (!grid) return;

    if (this.state.filteredEntries.length === 0) {
      this.showEmptyState();
      grid.innerHTML = '';
      return;
    }

    this.hideEmptyState();
    grid.innerHTML = '';

    this.state.filteredEntries.forEach(entry => {
      const card = this.createPosterCard(entry);
      grid.appendChild(card);
    });
  },

  /**
   * Create a poster card element
   * @param {Object} entry - Entry data
   * @returns {Element} Poster card element
   */
  createPosterCard(entry) {
    const card = createElement('article', {
      className: 'poster-card',
      'data-id': entry.id,
      'data-type': entry.type,
      role: 'listitem',
      tabIndex: '0'
    });

    const imageContainer = createElement('div', {
      className: 'poster-image-container'
    });

    const posterUrl = this.getTMDBImageUrl(entry.posterPath, 'w342');
    const img = createElement('img', {
      className: 'poster-image',
      src: posterUrl,
      alt: `${entry.title} (${entry.year})`,
      loading: 'lazy',
      decoding: 'async'
    });

    img.addEventListener('error', () => {
      // Fallback to placeholder
      imageContainer.innerHTML = `
        <div class="poster-placeholder">
          <div>${entry.title}</div>
        </div>
      `;
    });

    imageContainer.appendChild(img);

    // Overlay
    const overlay = createElement('div', {
      className: 'poster-overlay'
    });

    const title = createElement('h3', {
      className: 'poster-title',
      textContent: entry.title
    });

    const year = createElement('p', {
      className: 'poster-year',
      textContent: entry.year
    });

    const rating = this.createRatingDisplay(entry.rating);

    overlay.appendChild(title);
    overlay.appendChild(year);
    overlay.appendChild(rating);
    imageContainer.appendChild(overlay);
    card.appendChild(imageContainer);

    // Click handler
    card.addEventListener('click', () => {
      this.openDetailPanel(entry);
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.openDetailPanel(entry);
      }
    });

    return card;
  },

  /**
   * Create rating display element
   * @param {number} rating - Rating value (0-5)
   * @returns {Element} Rating element
   */
  createRatingDisplay(rating) {
    const container = createElement('div', {
      className: 'poster-rating'
    });

    const stars = createElement('div', {
      className: 'rating-stars'
    });

    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      const star = createElement('span', {
        className: 'rating-star',
        innerHTML: '★'
      });

      if (i < fullStars) {
        star.classList.add('filled');
      } else if (i === fullStars && hasHalfStar) {
        star.classList.add('half');
      } else {
        star.style.color = 'var(--color-text-tertiary)';
      }

      stars.appendChild(star);
    }

    const value = createElement('span', {
      className: 'rating-value',
      textContent: rating.toFixed(1)
    });

    container.appendChild(stars);
    container.appendChild(value);

    return container;
  },

  /**
   * Get TMDB image URL
   * @param {string} posterPath - Poster path from TMDB
   * @param {string} size - Image size (w92, w154, w185, w342, w500, w780, original)
   * @returns {string} Full image URL
   */
  getTMDBImageUrl(posterPath, size = 'w342') {
    if (!posterPath) return '/assets/images/placeholder.jpg';
    return `https://image.tmdb.org/t/p/${size}${posterPath}`;
  },

  /**
   * Open detail panel
   * @param {Object} entry - Entry to display
   */
  openDetailPanel(entry) {
    this.state.selectedEntry = entry;
    this.renderDetailPanel();
    this.showDetailPanel();
    this.updateURL(entry.id);
  },

  /**
   * Close detail panel
   */
  closeDetailPanel() {
    this.hideDetailPanel();
    this.state.selectedEntry = null;
    this.clearURL();
  },

  /**
   * Render detail panel content
   */
  renderDetailPanel() {
    const panel = $('#detail-panel-content');
    if (!panel || !this.state.selectedEntry) return;

    const entry = this.state.selectedEntry;

    panel.innerHTML = '';

    // Poster
    const poster = createElement('img', {
      className: 'detail-panel-poster',
      src: this.getTMDBImageUrl(entry.posterPath, 'w500'),
      alt: `${entry.title} (${entry.year})`
    });

    poster.addEventListener('error', () => {
      poster.src = '/assets/images/placeholder.jpg';
    });

    // Title
    const title = createElement('h1', {
      className: 'detail-panel-title',
      textContent: entry.title
    });

    // Meta
    const meta = createElement('div', {
      className: 'detail-panel-meta'
    });

    const year = createElement('span', {
      textContent: entry.year
    });

    const type = createElement('span', {
      textContent: entry.type === 'movie' ? 'Movie' : 'TV Series'
    });

    const watchedDate = createElement('span', {
      textContent: `Watched: ${formatDate(entry.watchedDate)}`
    });

    meta.appendChild(year);
    meta.appendChild(type);
    meta.appendChild(watchedDate);

    // Rating
    const ratingContainer = createElement('div', {
      className: 'detail-panel-rating'
    });

    const ratingStars = this.createRatingDisplay(entry.rating);
    ratingContainer.appendChild(ratingStars);

    // Review
    let reviewSection = null;
    if (entry.review) {
      reviewSection = createElement('div', {
        className: 'detail-panel-review'
      });

      const reviewTitle = createElement('h3', {
        textContent: 'Review'
      });

      const reviewText = createElement('p', {
        textContent: entry.review
      });

      reviewSection.appendChild(reviewTitle);
      reviewSection.appendChild(reviewText);
    }

    // Tags
    let tagsContainer = null;
    if (entry.tags && entry.tags.length > 0) {
      tagsContainer = createElement('div', {
        className: 'detail-panel-tags'
      });

      entry.tags.forEach(tag => {
        const tagElement = createElement('span', {
          className: 'tag',
          textContent: tag
        });
        tagsContainer.appendChild(tagElement);
      });
    }

    // Assemble
    panel.appendChild(poster);
    panel.appendChild(title);
    panel.appendChild(meta);
    panel.appendChild(ratingContainer);
    if (reviewSection) panel.appendChild(reviewSection);
    if (tagsContainer) panel.appendChild(tagsContainer);
  },

  /**
   * Show detail panel
   */
  showDetailPanel() {
    const panel = $('#detail-panel');
    const grid = $('#poster-grid');

    if (panel) {
      panel.classList.add('open');
      panel.setAttribute('aria-hidden', 'false');
    }

    if (grid) {
      grid.classList.add('panel-open');
    }

    // Prevent body scroll
    document.body.style.overflow = 'hidden';
  },

  /**
   * Hide detail panel
   */
  hideDetailPanel() {
    const panel = $('#detail-panel');
    const grid = $('#poster-grid');

    if (panel) {
      panel.classList.remove('open');
      panel.setAttribute('aria-hidden', 'true');
    }

    if (grid) {
      grid.classList.remove('panel-open');
    }

    // Restore body scroll
    document.body.style.overflow = '';
  },

  /**
   * Update URL with entry ID
   * @param {string} entryId - Entry ID
   */
  updateURL(entryId) {
    const url = `/catalogue/${entryId}`;
    window.history.pushState({}, '', url);
  },

  /**
   * Clear URL parameters
   */
  clearURL() {
    window.history.pushState({}, '', '/catalogue');
  },

  /**
   * Handle type filter change
   * @param {string} type - Filter type
   */
  handleTypeFilter(type) {
    this.state.activeType = type;
    this.applyFilters();
    this.render();
    setURLParam('type', type === 'all' ? null : type);
  },

  /**
   * Handle sort change
   * @param {string} sortBy - Sort option
   */
  handleSort(sortBy) {
    this.state.sortBy = sortBy;
    this.applyFilters();
    this.render();
    setURLParam('sort', sortBy);
  },

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Type filter buttons
    const filterButtons = $$('.type-filter-btn');
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-type');
        this.handleTypeFilter(type);
      });
    });

    // Sort dropdown
    const sortSelect = $('#sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.handleSort(e.target.value);
      });
    }

    // Detail panel close button
    const closeBtn = $('#detail-panel-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.closeDetailPanel();
      });
    }

    // Close panel on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.state.selectedEntry) {
        this.closeDetailPanel();
      }
    });

    // Close panel on overlay click (if applicable)
    const panel = $('#detail-panel');
    if (panel) {
      panel.addEventListener('click', (e) => {
        if (e.target === panel) {
          this.closeDetailPanel();
        }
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

    // Handle URL changes (back button)
    window.addEventListener('popstate', () => {
      const path = window.location.pathname;
      const match = path.match(/\/catalogue\/(.+)$/);
      if (match) {
        const entryId = match[1];
        const entry = this.state.entries.find(e => e.id === entryId);
        if (entry) {
          this.openDetailPanel(entry);
        }
      } else {
        this.closeDetailPanel();
      }
    });

    // Load entry from URL on page load
    const path = window.location.pathname;
    const match = path.match(/\/catalogue\/(.+)$/);
    if (match) {
      const entryId = match[1];
      // Wait for entries to load
      if (this.state.entries.length > 0) {
        const entry = this.state.entries.find(e => e.id === entryId);
        if (entry) {
          this.openDetailPanel(entry);
        }
      } else {
        // If entries not loaded yet, wait for them
        const checkEntries = setInterval(() => {
          if (this.state.entries.length > 0) {
            clearInterval(checkEntries);
            const entry = this.state.entries.find(e => e.id === entryId);
            if (entry) {
              this.openDetailPanel(entry);
            }
          }
        }, 100);
      }
    }
  },

  /**
   * Show loading state
   */
  showLoading() {
    const loading = $('#loading-state');
    const grid = $('#poster-grid');
    const empty = $('#empty-state');

    if (loading) loading.style.display = 'flex';
    if (grid) grid.innerHTML = '';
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
    const grid = $('#poster-grid');
    if (grid) {
      grid.innerHTML = `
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
    CatalogueModule.init();
  });
} else {
  CatalogueModule.init();
}

export default CatalogueModule;

