import { Component } from '@theme/component';
import { StandardEvents } from '@shopify/events';

/** How long the round cart button shows its "added" check mark. */
const ADDED_DURATION = 2000;

/**
 * Product tile colour swatches: hovering or focusing a swatch shows that colour's
 * image in the tile, points the title and cart links at that variant (or, for linked
 * colours, that product, whose title is shown as well) and makes
 * the add-to-cart form add it (snippets/product-cart-button.liquid). The
 * swatch images are preloaded when the pointer first reaches the swatch row, so the
 * swap is instant. Without this script the tile shows its default image and links.
 * The swatches themselves are links, so clicking or tapping one opens that colour.
 *
 * The round cart button also shows its own progress: busy (and disabled, so a second
 * click cannot add the item twice) while the add is sent, then a check mark. The add
 * can take a moment, especially the first one, when Shopify still has to create the
 * cart, and without this the button looked as if the click had done nothing.
 *
 * @typedef {object} Refs
 * @property {HTMLImageElement} [image] - The tile image.
 * @property {HTMLAnchorElement} [link] - Title link (stretched over the tile).
 * @property {HTMLAnchorElement} [cartLink] - Cart button that links to the product page.
 * @property {HTMLAnchorElement[]} [swatches] - Colour swatch links.
 *
 * @extends {Component<Refs>}
 */
class ProductTileComponent extends Component {
  #preloaded = false;

  /** @type {number | undefined} */
  #addedTimer;

  connectedCallback() {
    super.connectedCallback();
    // Dispatched by the tile's product-form-component and bubbles up through the tile
    this.addEventListener(StandardEvents.cartLinesUpdate, this.#handleCartAdd);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener(StandardEvents.cartLinesUpdate, this.#handleCartAdd);
    window.clearTimeout(this.#addedTimer);
  }

  /**
   * Shows the add's progress on the round cart button.
   *
   * @param {import('@shopify/events').CartLinesUpdateEvent} event
   */
  #handleCartAdd = (event) => {
    if (event.action !== 'add') return;

    const button = this.querySelector('product-form-component button[name="add"]');
    if (!(button instanceof HTMLButtonElement)) return;

    const hadFocus = document.activeElement === button;
    window.clearTimeout(this.#addedTimer);
    button.dataset.state = 'adding';
    button.setAttribute('aria-busy', 'true');
    button.disabled = true;

    const finish = (/** @type {boolean} */ added) => {
      button.removeAttribute('aria-busy');
      button.disabled = false;
      // Disabling the button drops keyboard focus; give it back
      if (hadFocus && document.activeElement !== button) button.focus({ preventScroll: true });

      if (!added) {
        delete button.dataset.state;
        return;
      }

      button.dataset.state = 'added';
      this.#addedTimer = window.setTimeout(() => {
        delete button.dataset.state;
      }, ADDED_DURATION);
    };

    if (!event.promise) {
      finish(true);
      return;
    }

    event.promise.then(({ detail }) => finish(!detail?.didError)).catch(() => finish(false));
  };

  /**
   * Shows the colour of the swatch that was hovered or focused.
   *
   * @param {Event} event
   */
  preview(event) {
    const swatch = event.target;
    if (!(swatch instanceof HTMLElement)) return;
    if (swatch.dataset.selected === 'true') return;

    for (const other of this.refs.swatches ?? []) {
      other.dataset.selected = String(other === swatch);
    }

    const { image, link, cartLink } = this.refs;
    const { src, srcset, url, title } = swatch.dataset;

    if (image && src) {
      if (srcset) image.srcset = srcset;
      image.src = src;
    }

    if (url) {
      if (link) link.href = url;
      if (cartLink) cartLink.href = url;
    }

    // Linked colours are separate products, so the title follows the colour shown too
    if (title && link) link.textContent = title;

    // The cart form (a nested product-form-component, so not in this tile's refs) adds the colour shown
    const { variantId, available } = swatch.dataset;
    const variantInput = this.querySelector('product-form-component input[name="id"]');
    const addButton = this.querySelector('product-form-component button[name="add"]');
    if (variantId && variantInput instanceof HTMLInputElement) variantInput.value = variantId;
    if (available && addButton instanceof HTMLButtonElement) addButton.disabled = available !== 'true';
  }

  /**
   * Fetches every swatch image once, at the tile's rendered size, before the first swap.
   */
  preload() {
    if (this.#preloaded) return;
    this.#preloaded = true;

    const sizes = this.refs.image?.sizes ?? '';
    for (const swatch of this.refs.swatches ?? []) {
      const { src, srcset } = swatch.dataset;
      if (!src) continue;

      const preloader = new Image();
      if (sizes) preloader.sizes = sizes;
      if (srcset) preloader.srcset = srcset;
      preloader.src = src;
    }
  }
}

if (!customElements.get('product-tile-component')) {
  customElements.define('product-tile-component', ProductTileComponent);
}
