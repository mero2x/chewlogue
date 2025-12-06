/* ============================================
   丸 (Maru) - Catalogue Statistics
   Calculate and display catalogue statistics
   ============================================ */

import { fetchJSON, $, createElement, formatDate } from './utils.js';

const CatalogueStats = {
  state: {
    entries: []
  },

  /**
   * Initialize statistics module
   */
  async init() {
    try {
      await this.fetchEntries();
      this.calculateAndRender();
      this.bindEvents();
    } catch (error) {
      console.error('Failed to initialize statistics:', error);
      this.showError('Failed to load statistics. Please refresh the page.');
    }
  },

  /**
   * Fetch entries from movies.json
   */
  async fetchEntries() {
    try {
      const data = await fetchJSON('/data/movies.json');
      this.state.entries = data.entries;
    } catch (error) {
      console.error('Error fetching entries:', error);
      this.state.entries = [];
      throw error;
    }
  },

  /**
   * Calculate and render all statistics
   */
  calculateAndRender() {
    this.renderSummaryStats();
    this.renderRatingDistribution();
    this.renderGenreBreakdown();
    this.renderTimeline();
    this.renderDecades();
  },

  /**
   * Render summary statistics
   */
  renderSummaryStats() {
    const container = $('#summary-stats');
    if (!container) return;

    const stats = this.calculateSummaryStats();
    container.innerHTML = '';

    const statCards = [
      { label: 'Total Movies', value: stats.totalMovies },
      { label: 'Total TV Shows', value: stats.totalTV },
      { label: 'Average Rating', value: stats.averageRating.toFixed(1) },
      { label: 'This Year', value: stats.thisYear }
    ];

    statCards.forEach(stat => {
      const card = createElement('div', {
        className: 'stat-card'
      });

      const value = createElement('div', {
        className: 'stat-value',
        textContent: stat.value
      });

      const label = createElement('div', {
        className: 'stat-label',
        textContent: stat.label
      });

      card.appendChild(value);
      card.appendChild(label);
      container.appendChild(card);
    });
  },

  /**
   * Calculate summary statistics
   */
  calculateSummaryStats() {
    const movies = this.state.entries.filter(e => e.type === 'movie');
    const tv = this.state.entries.filter(e => e.type === 'tv');

    const totalRatings = this.state.entries.reduce((sum, e) => sum + e.rating, 0);
    const averageRating = this.state.entries.length > 0
      ? totalRatings / this.state.entries.length
      : 0;

    const currentYear = new Date().getFullYear();
    const thisYear = this.state.entries.filter(e => {
      const watchedYear = new Date(e.watchedDate).getFullYear();
      return watchedYear === currentYear;
    }).length;

    return {
      totalMovies: movies.length,
      totalTV: tv.length,
      averageRating,
      thisYear
    };
  },

  /**
   * Render rating distribution chart
   */
  renderRatingDistribution() {
    const container = $('#rating-chart');
    if (!container) return;

    const distribution = this.calculateRatingDistribution();
    container.innerHTML = '';

    const chart = createElement('div', {
      className: 'rating-chart'
    });

    // Sort by rating (highest first)
    const sortedRatings = Object.entries(distribution)
      .map(([rating, count]) => ({ rating: parseFloat(rating), count }))
      .sort((a, b) => b.rating - a.rating);

    const maxCount = Math.max(...sortedRatings.map(r => r.count));

    sortedRatings.forEach(({ rating, count }) => {
      const item = createElement('div', {
        className: 'rating-bar-item'
      });

      const label = createElement('div', {
        className: 'rating-label',
        textContent: `${rating.toFixed(1)}★`
      });

      const barContainer = createElement('div', {
        className: 'rating-bar-container'
      });

      const width = maxCount > 0 ? (count / maxCount) * 100 : 0;
      const bar = createElement('div', {
        className: 'rating-bar',
        style: `width: ${width}%`
      });

      const countLabel = createElement('span', {
        className: 'rating-count',
        textContent: count > 0 ? count : ''
      });

      bar.appendChild(countLabel);
      barContainer.appendChild(bar);
      item.appendChild(label);
      item.appendChild(barContainer);
      chart.appendChild(item);
    });

    container.appendChild(chart);
  },

  /**
   * Calculate rating distribution
   */
  calculateRatingDistribution() {
    const distribution = {};

    // Initialize all possible ratings (0.5 to 5.0 in 0.5 increments)
    for (let i = 0.5; i <= 5.0; i += 0.5) {
      distribution[i.toFixed(1)] = 0;
    }

    // Count ratings
    this.state.entries.forEach(entry => {
      const rating = entry.rating.toFixed(1);
      if (distribution[rating] !== undefined) {
        distribution[rating]++;
      }
    });

    return distribution;
  },

  /**
   * Render genre breakdown chart
   */
  renderGenreBreakdown() {
    const container = $('#genre-chart');
    if (!container) return;

    const genres = this.calculateGenreBreakdown();
    container.innerHTML = '';

    const chart = createElement('div', {
      className: 'genre-chart'
    });

    // Get top 10 genres
    const topGenres = Object.entries(genres)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    const maxCount = topGenres.length > 0 ? topGenres[0][1] : 0;

    topGenres.forEach(([genre, count]) => {
      const item = createElement('div', {
        className: 'genre-bar-item'
      });

      const label = createElement('div', {
        className: 'genre-label',
        textContent: genre.charAt(0).toUpperCase() + genre.slice(1)
      });

      const barContainer = createElement('div', {
        className: 'genre-bar-container'
      });

      const width = maxCount > 0 ? (count / maxCount) * 100 : 0;
      const bar = createElement('div', {
        className: 'genre-bar',
        style: `width: ${width}%`
      });

      const countLabel = createElement('span', {
        className: 'genre-count',
        textContent: count
      });

      bar.appendChild(countLabel);
      barContainer.appendChild(bar);
      item.appendChild(label);
      item.appendChild(barContainer);
      chart.appendChild(item);
    });

    container.appendChild(chart);
  },

  /**
   * Calculate genre breakdown
   */
  calculateGenreBreakdown() {
    const genres = {};

    this.state.entries.forEach(entry => {
      if (entry.tags && Array.isArray(entry.tags)) {
        entry.tags.forEach(tag => {
          genres[tag] = (genres[tag] || 0) + 1;
        });
      }
    });

    return genres;
  },

  /**
   * Render timeline chart
   */
  renderTimeline() {
    const container = $('#timeline-chart');
    if (!container) return;

    const timeline = this.calculateTimeline();
    container.innerHTML = '';

    const chart = createElement('div', {
      className: 'timeline-chart'
    });

    // Sort by date (newest first)
    const sortedMonths = Object.entries(timeline)
      .sort((a, b) => new Date(b[0]) - new Date(a[0]))
      .slice(0, 12); // Show last 12 months

    const maxCount = sortedMonths.length > 0
      ? Math.max(...sortedMonths.map(([, count]) => count))
      : 0;

    sortedMonths.forEach(([month, count]) => {
      const item = createElement('div', {
        className: 'timeline-item'
      });

      const date = new Date(month);
      const label = createElement('div', {
        className: 'timeline-label',
        textContent: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      });

      const barContainer = createElement('div', {
        className: 'timeline-bar-container'
      });

      const width = maxCount > 0 ? (count / maxCount) * 100 : 0;
      const bar = createElement('div', {
        className: 'timeline-bar',
        style: `width: ${width}%`
      });

      const countLabel = createElement('div', {
        className: 'timeline-count',
        textContent: count
      });

      barContainer.appendChild(bar);
      item.appendChild(label);
      item.appendChild(barContainer);
      item.appendChild(countLabel);
      chart.appendChild(item);
    });

    container.appendChild(chart);
  },

  /**
   * Calculate timeline (watches per month)
   */
  calculateTimeline() {
    const timeline = {};

    this.state.entries.forEach(entry => {
      const date = new Date(entry.watchedDate);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      timeline[monthKey] = (timeline[monthKey] || 0) + 1;
    });

    return timeline;
  },

  /**
   * Render decades chart
   */
  renderDecades() {
    const container = $('#decades-chart');
    if (!container) return;

    const decades = this.calculateDecades();
    container.innerHTML = '';

    const chart = createElement('div', {
      className: 'decades-chart'
    });

    // Sort decades
    const sortedDecades = Object.entries(decades)
      .sort((a, b) => parseInt(a[0]) - parseInt(b[0]));

    const maxCount = sortedDecades.length > 0
      ? Math.max(...sortedDecades.map(([, count]) => count))
      : 0;

    sortedDecades.forEach(([decade, count]) => {
      const item = createElement('div', {
        className: 'decade-item'
      });

      const label = createElement('div', {
        className: 'decade-label',
        textContent: `${decade}s`
      });

      const bar = createElement('div', {
        className: 'decade-bar'
      });

      const height = maxCount > 0 ? (count / maxCount) * 100 : 0;
      const barFill = createElement('div', {
        className: 'decade-bar-fill',
        style: `height: ${height}%`
      });

      const countLabel = createElement('div', {
        className: 'decade-count',
        textContent: count
      });

      bar.appendChild(barFill);
      item.appendChild(label);
      item.appendChild(bar);
      item.appendChild(countLabel);
      chart.appendChild(item);
    });

    container.appendChild(chart);
  },

  /**
   * Calculate release decades
   */
  calculateDecades() {
    const decades = {};

    this.state.entries.forEach(entry => {
      const decade = Math.floor(entry.year / 10) * 10;
      const decadeKey = decade.toString();
      decades[decadeKey] = (decades[decadeKey] || 0) + 1;
    });

    return decades;
  },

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
  },

  /**
   * Show error message
   * @param {string} message - Error message
   */
  showError(message) {
    const container = $('.main-content .container');
    if (container) {
      container.innerHTML = `
        <div class="empty-state">
          <p class="text-secondary">${message}</p>
        </div>
      `;
    }
  }
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    CatalogueStats.init();
  });
} else {
  CatalogueStats.init();
}

export default CatalogueStats;

