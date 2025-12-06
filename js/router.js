/* ============================================
   丸 (Maru) - Router
   Client-side routing with pushState
   ============================================ */

const Router = {
  /**
   * Navigate to a URL using pushState
   * @param {string} url - URL to navigate to
   * @param {boolean} replace - Whether to replace current history entry
   */
  navigateTo(url, replace = false) {
    if (replace) {
      window.history.replaceState({}, '', url);
    } else {
      window.history.pushState({}, '', url);
    }

    // Dispatch custom event for route change
    window.dispatchEvent(new CustomEvent('routechange', { detail: { url } }));
  },

  /**
   * Get current route path
   * @returns {string} Current pathname
   */
  getCurrentPath() {
    return window.location.pathname;
  },

  /**
   * Extract slug from URL path
   * @param {string} pattern - Route pattern (e.g., '/post/:slug')
   * @param {string} path - Current path
   * @returns {Object|null} Matched params or null
   */
  matchRoute(pattern, path) {
    const patternParts = pattern.split('/').filter(Boolean);
    const pathParts = path.split('/').filter(Boolean);

    if (patternParts.length !== pathParts.length) {
      return null;
    }

    const params = {};
    for (let i = 0; i < patternParts.length; i++) {
      const patternPart = patternParts[i];
      const pathPart = pathParts[i];

      if (patternPart.startsWith(':')) {
        const paramName = patternPart.slice(1);
        params[paramName] = pathPart;
      } else if (patternPart !== pathPart) {
        return null;
      }
    }

    return params;
  },

  /**
   * Extract slug from /post/:slug route
   * @returns {string|null} Post slug or null
   */
  getPostSlug() {
    const path = this.getCurrentPath();
    const match = this.matchRoute('/post/:slug', path);
    return match ? match.slug : null;
  },

  /**
   * Extract ID from /catalogue/:id route
   * @returns {string|null} Entry ID or null
   */
  getCatalogueId() {
    const path = this.getCurrentPath();
    const match = this.matchRoute('/catalogue/:id', path);
    return match ? match.id : null;
  },

  /**
   * Initialize router with popstate handler
   */
  init() {
    // Handle browser back/forward buttons
    window.addEventListener('popstate', (event) => {
      window.dispatchEvent(new CustomEvent('routechange', {
        detail: { url: window.location.href }
      }));
    });
  }
};

// Initialize router
Router.init();

export default Router;

