/* ============================================
   丸 (Maru) - Lightbox Component
   Image lightbox viewer with navigation
   ============================================ */

import { $, createElement } from './utils.js';

const Lightbox = {
  state: {
    images: [],
    currentIndex: 0,
    isOpen: false,
    previousFocus: null
  },

  /**
   * Initialize the lightbox
   */
  init() {
    this.createLightboxElement();
    this.bindEvents();
  },

  /**
   * Create lightbox DOM element
   */
  createLightboxElement() {
    // Check if lightbox already exists
    if ($('#lightbox')) {
      return;
    }

    const lightbox = createElement('div', {
      id: 'lightbox',
      className: 'lightbox',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Image lightbox',
      tabIndex: '-1'
    });

    const overlay = createElement('div', {
      className: 'lightbox-overlay',
      'aria-hidden': 'true'
    });

    const container = createElement('div', {
      className: 'lightbox-container'
    });

    const imageContainer = createElement('div', {
      className: 'lightbox-image-container'
    });

    const img = createElement('img', {
      className: 'lightbox-image',
      alt: '',
      'aria-hidden': 'true'
    });

    const closeBtn = createElement('button', {
      className: 'lightbox-close',
      'aria-label': 'Close lightbox',
      innerHTML: '×'
    });

    const prevBtn = createElement('button', {
      className: 'lightbox-nav lightbox-nav-prev',
      'aria-label': 'Previous image',
      innerHTML: '‹'
    });

    const nextBtn = createElement('button', {
      className: 'lightbox-nav lightbox-nav-next',
      'aria-label': 'Next image',
      innerHTML: '›'
    });

    const counter = createElement('div', {
      className: 'lightbox-counter',
      'aria-live': 'polite',
      'aria-atomic': 'true'
    });

    const caption = createElement('div', {
      className: 'lightbox-caption',
      'aria-live': 'polite'
    });

    imageContainer.appendChild(img);
    container.appendChild(imageContainer);
    container.appendChild(closeBtn);
    container.appendChild(prevBtn);
    container.appendChild(nextBtn);
    container.appendChild(counter);
    container.appendChild(caption);
    lightbox.appendChild(overlay);
    lightbox.appendChild(container);

    document.body.appendChild(lightbox);
  },

  /**
   * Open lightbox with images
   * @param {Array} images - Array of image objects {src, alt, caption}
   * @param {number} startIndex - Starting image index
   */
  open(images, startIndex = 0) {
    if (!images || images.length === 0) {
      console.error('No images provided to lightbox');
      return;
    }

    this.state.images = images;
    this.state.currentIndex = Math.max(0, Math.min(startIndex, images.length - 1));
    this.state.isOpen = true;
    this.state.previousFocus = document.activeElement;

    this.render();
    this.show();
    this.preventBodyScroll();
    this.trapFocus();
    this.preloadAdjacentImages();
  },

  /**
   * Close lightbox
   */
  close() {
    if (!this.state.isOpen) return;

    this.state.isOpen = false;
    this.hide();
    this.restoreBodyScroll();
    this.releaseFocus();

    // Clear images after animation
    setTimeout(() => {
      this.state.images = [];
      this.state.currentIndex = 0;
    }, 300);
  },

  /**
   * Show lightbox
   */
  show() {
    const lightbox = $('#lightbox');
    if (!lightbox) return;

    lightbox.classList.add('open');
    // Force reflow for animation
    lightbox.offsetHeight;

    // Focus the lightbox
    lightbox.focus();
  },

  /**
   * Hide lightbox
   */
  hide() {
    const lightbox = $('#lightbox');
    if (!lightbox) return;

    lightbox.classList.remove('open');
  },

  /**
   * Render current image
   */
  render() {
    const img = $('.lightbox-image');
    const counter = $('.lightbox-counter');
    const caption = $('.lightbox-caption');
    const prevBtn = $('.lightbox-nav-prev');
    const nextBtn = $('.lightbox-nav-next');

    if (!img || this.state.images.length === 0) return;

    const currentImage = this.state.images[this.state.currentIndex];

    // Update image
    img.classList.add('loading');
    img.src = currentImage.src;
    img.alt = currentImage.alt || '';

    img.onload = () => {
      img.classList.remove('loading');
    };

    img.onerror = () => {
      img.classList.remove('loading');
      img.src = '/assets/images/placeholder.jpg';
      img.alt = 'Image unavailable';
    };

    // Update counter
    if (counter) {
      counter.textContent = `${this.state.currentIndex + 1} / ${this.state.images.length}`;
      counter.setAttribute('aria-label', `Image ${this.state.currentIndex + 1} of ${this.state.images.length}`);
    }

    // Update caption
    if (caption) {
      if (currentImage.caption) {
        caption.textContent = currentImage.caption;
        caption.style.display = 'block';
      } else {
        caption.style.display = 'none';
      }
    }

    // Update navigation buttons
    if (prevBtn) {
      prevBtn.disabled = this.state.currentIndex === 0;
    }
    if (nextBtn) {
      nextBtn.disabled = this.state.currentIndex === this.state.images.length - 1;
    }

    // Update ARIA label
    const lightbox = $('#lightbox');
    if (lightbox) {
      const altText = currentImage.alt || currentImage.caption || '';
      lightbox.setAttribute('aria-label', `Image ${this.state.currentIndex + 1} of ${this.state.images.length}${altText ? `: ${altText}` : ''}`);
    }
  },

  /**
   * Navigate to next image
   */
  next() {
    if (this.state.currentIndex < this.state.images.length - 1) {
      this.state.currentIndex++;
      this.render();
      this.preloadAdjacentImages();
    }
  },

  /**
   * Navigate to previous image
   */
  prev() {
    if (this.state.currentIndex > 0) {
      this.state.currentIndex--;
      this.render();
      this.preloadAdjacentImages();
    }
  },

  /**
   * Preload adjacent images for smoother navigation
   */
  preloadAdjacentImages() {
    const preloadIndexes = [
      this.state.currentIndex - 1,
      this.state.currentIndex + 1
    ].filter(idx => idx >= 0 && idx < this.state.images.length);

    preloadIndexes.forEach(idx => {
      const img = new Image();
      img.src = this.state.images[idx].src;
    });
  },

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Close button
    const closeBtn = $('.lightbox-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    // Navigation buttons
    const prevBtn = $('.lightbox-nav-prev');
    const nextBtn = $('.lightbox-nav-next');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => this.prev());
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.next());
    }

    // Overlay click to close
    const overlay = $('.lightbox-overlay');
    if (overlay) {
      overlay.addEventListener('click', () => this.close());
    }

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!this.state.isOpen) return;

      switch (e.key) {
        case 'Escape':
          e.preventDefault();
          this.close();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          this.prev();
          break;
        case 'ArrowRight':
          e.preventDefault();
          this.next();
          break;
      }
    });

    // Touch/swipe support
    this.initTouchSupport();
  },

  /**
   * Initialize touch/swipe support
   */
  initTouchSupport() {
    const imageContainer = $('.lightbox-image-container');
    if (!imageContainer) return;

    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;

    imageContainer.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    imageContainer.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      touchEndY = e.changedTouches[0].screenY;
      this.handleSwipe(touchStartX, touchStartY, touchEndX, touchEndY);
    }, { passive: true });
  },

  /**
   * Handle swipe gesture
   * @param {number} startX - Touch start X coordinate
   * @param {number} startY - Touch start Y coordinate
   * @param {number} endX - Touch end X coordinate
   * @param {number} endY - Touch end Y coordinate
   */
  handleSwipe(startX, startY, endX, endY) {
    const swipeThreshold = 50;
    const diffX = startX - endX;
    const diffY = startY - endY;

    // Only handle horizontal swipes
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > swipeThreshold) {
      if (diffX > 0) {
        // Swipe left - next image
        this.next();
      } else {
        // Swipe right - previous image
        this.prev();
      }
    }
  },

  /**
   * Prevent body scroll when lightbox is open
   */
  preventBodyScroll() {
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${this.getScrollbarWidth()}px`;
  },

  /**
   * Restore body scroll
   */
  restoreBodyScroll() {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  },

  /**
   * Get scrollbar width to prevent layout shift
   */
  getScrollbarWidth() {
    const outer = document.createElement('div');
    outer.style.visibility = 'hidden';
    outer.style.overflow = 'scroll';
    outer.style.msOverflowStyle = 'scrollbar';
    document.body.appendChild(outer);

    const inner = document.createElement('div');
    outer.appendChild(inner);

    const scrollbarWidth = outer.offsetWidth - inner.offsetWidth;
    outer.parentNode.removeChild(outer);

    return scrollbarWidth;
  },

  /**
   * Trap focus within lightbox
   */
  trapFocus() {
    const lightbox = $('#lightbox');
    if (!lightbox) return;

    const focusableElements = lightbox.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    lightbox.addEventListener('keydown', handleTabKey);
    this.state.focusTrapHandler = handleTabKey;
  },

  /**
   * Release focus trap
   */
  releaseFocus() {
    if (this.state.previousFocus && this.state.previousFocus.focus) {
      this.state.previousFocus.focus();
    }
  }
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    Lightbox.init();
  });
} else {
  Lightbox.init();
}

export default Lightbox;

