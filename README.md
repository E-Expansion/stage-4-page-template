# Atelier: Shopify page template

A generic Shopify theme template for E-Expansion, built on Shopify's **Horizon** theme. It is designed around a fictional leather goods brand, "Atelier". The goal is a reusable starting point for client stores. Pages are built from a small set of shared components, and every page with dynamic content is a single template filled from Shopify data.

- **Repository:** `E-Expansion/stage-4-page-template`
- **Dev store:** `stageproject-spikes-en-sparrow.myshopify.com`, theme `stage-4-page-template/main`
- **Theme-wide conventions:** [AGENTS.md](AGENTS.md) covers file contracts, Liquid, CSS and JavaScript

## Status

| Page | Template | Status |
|---|---|---|
| Homepage | `templates/index.json` | Done |
| Header, top bar, footer | `sections/header-group.json`, `sections/footer-group.json` | Done |
| Collection | `templates/collection.json` | Done; needs store setup (see below) |
| Product | `templates/product.json` | Done; needs store setup (see below) |
| Search | `templates/search.json` | Done (uses the collection sections) |
| Journal (blog) | `templates/blog.json` | Done; optional store setup (see below) |
| Article | `templates/article.json` | Done; needs store setup (see below) |
| Contact, FAQ | `templates/page.contact.json`, `templates/page.faq.json` | Done; fill in contact details and the store's sender email |
| Cart, 404 | `templates/cart.json`, `templates/404.json` | Product suggestions use the shared product tile; `/cart` redirects to the cart drawer (see below) |

## Working on the theme

You need the [Shopify CLI](https://shopify.dev/docs/api/shopify-cli) and access to the dev store.

```bash
shopify theme dev --store stageproject-spikes-en-sparrow   # local preview with hot reload
shopify theme check --path .                               # lint; should report 0 errors
```

### Git and the Shopify sync

The live theme is connected to this repository through Shopify's GitHub integration:
- **Pushes to `main`** are deployed to the store automatically.
- **Changes made in the theme editor** come back as "Update from Shopify" commits. These mostly touch `templates/*.json`, `config/settings_data.json` and locale files.

Because of that:
- **Pull before you commit.** Otherwise you get merge conflicts in the template JSON files.
- **Check JSON templates after a merge.** A merge has dropped a section here before. After merging, check that every ID in a template's `order` also exists in its `sections`.
- **Expect brief errors after a push.** Shopify applies a push file by file. When code moves between files (for example a renamed snippet), the store can show "Could not find asset" errors for a minute. Wait for the sync to finish before debugging.

The files in `.shopifyignore`, including this README and `AGENTS.md`, are never uploaded to the store.

## Principles

1. **No hard-coded colours or fonts.** Colours come from the theme palette (*Theme settings → Colors*). Setting defaults reference the palette, e.g. `{{ settings.color_palette.color3 }}`. Fonts and sizes use the theme's CSS variables (`--font-heading--family`, `--font-size--lg`, `--gap-md`, …).
2. **Reuse before you build.** Before adding markup, check whether a shared snippet below already covers it, and extend that instead of duplicating it.
3. **One template per page type.** Product, collection, blog and article pages read their content from Shopify data and metafields, never from per-item copies of a template.
4. **Translatable.** Editor labels live in `locales/*.schema.json` (23 languages). Storefront text lives in `locales/*.json` (34 languages). New keys are added to every file.

### Palette

| Slot | Colour | Used for |
|---|---|---|
| `background` | #FFFFFF | Page and card backgrounds |
| `foreground` | #000000 | Text |
| `color1` | #333333 | Dark UI, "New" / "Care guide" badges |
| `color2` | #DFDFDF | Borders |
| `color3` | #B5532F | Accent: buttons, links, low stock |
| `color4` | #B8860B | Rating stars, "Materials" badge |
| `color5` | #2E7D4F | In stock, "Best seller" / "Buying guide" badges |

## Shared components

All of these are snippets in `snippets/` (unless noted) and are called with `{% render %}`. Each file starts with a `{% doc %}` block that lists its parameters.

| Component | What it renders | Used in |
|---|---|---|
| `section-heading` | Heading row: title, text, and a link or side text | Category selector, curated products, UGC, press |
| `.snap-carousel` (class in `assets/base.css`) | Grid on desktop, swipeable row on mobile | Category selector, curated products, subcategories |
| `product-tile` (+ `assets/product-tile.js`) | Product card: badge, colour swatches with image preview on hover, rating, price, stock, add to cart | Curated products (homepage, cart, 404), collection and search grid, related products, article sidebar |
| `product-row` | Product as a horizontal row: badge, image, title, short description, rating, stock, price with discount, swatches | Search drawer |
| `product-swatches`, `product-price`, `product-stock` | Parts shared by `product-tile` and `product-row`: colour swatches (image preview on hover), price with optional "Save x%", stock status | Product tile, product row |
| `linked-colors` | The colours of a product that are separate products (`custom.variant_a/b/c`), as links (variant picker) or swatches (cards); one lookup so every place shows the same colours | Variant picker, product swatches |
| `variant-media-id` | ID of the gallery image that shows a variant's colour (variant image, else alt text or file name that mentions the colour) | Product gallery, product swatches |
| `product-meta-row` | Rating, "sold this week" and stock in one row | Product meta block, sticky add to cart |
| `product-hidden` | Whether a product stays out of lists (`seo.hidden` = 1), e.g. gift wrap | Collection and search grid, search drawer, recommendations, curated products |
| `product-cart-button` | Round add-to-cart button; adds directly for single-variant or colour-only products (the hovered swatch picks the colour), otherwise links to the product | Product tile, product row |
| `cart-notification` (+ `assets/cart-notification.js`) | "Added to cart" notification at the top right after any add to cart, with View cart and Check out | Layout (every page) |
| `search-drawer` (+ `assets/search-drawer.js`) | Right-hand search panel with live results, opened from the header search fields | Header |
| `product-mention` | Small product card (`row` or `stack` layout) | Article content |
| `article-meta` | Read time and date of an article | Article card, article author line |
| `article-images` | Row of images inside an article | Article content |
| `article-toc` (+ `assets/article-toc.js`) | List of an article's h2s that tracks the current one | Article sidebar, article content |
| `article-sidebar` | On this page, Keep reading and the product tile | Article page |
| `cta-banner` | Dark banner with text and a button | Article content |
| `button-color-vars` | Custom properties that recolour primary buttons | Newsletter signup, article content |
| `category-tile` | Collection tile (normal or `small`) | Category selector, subcategories |
| `article-card` | Article card (`card`, `featured` or `link` layout) | Featured article, blog grid, article sidebar |
| `tag-badge` | Coloured badge from product or article tags | Product tile, article card |
| `listing-toolbar-styles` | Styles for the bar above a listing and the paging below it | Collection and blog listings |
| `star-rating` | Five stars from the review metafields | Product tile, product mention |
| `author-byline` | Avatar and author name, from the article's `custom.author` | Press mentions, article card |
| `author-bio` | "About the author" card | Article page |
| `page-heading` | Breadcrumbs, h1, optional tag badge and text | Page header, article header |
| `breadcrumbs` | Trail built from the current page, with structured data | Page heading |
| `faq-accordion` | One FAQ question (native `<details>`) | FAQ section, article FAQ |
| `faq-structured-data` | FAQPage structured data | FAQ section, article FAQ |
| `seo-text-block` | Bordered long-form text card | SEO text section |
| `chat-trigger-script` | Opens Shopify Inbox from any `[data-chat-trigger]` link | Footer, FAQ |

**Theme-wide settings for these components:**
- *Theme settings → Badges*: six tag badge rules (tag, label, colour). They apply to both products and articles.
- *Theme settings → Product cards*: which parts of the product tile show (badge, colours as text/swatches/both, rating, stock, cart button), the maximum number of swatches, the low-stock threshold, plus stock and star colours.

## Sections

### Homepage (`templates/index.json`)

`hero-banner` → `usp-bar` → `category-selector` → `press-mentions` → `curated-products` → `ugc-grid` → `brand-story` → `faq` → `newsletter-signup`

### Collection (`templates/collection.json`)

`page-header` → `subcategories` → `collection-filters` (products, filters, sorting, pagination) → `seo-text` → `faq`

### Search (`templates/search.json`)

`page-header` → `subcategories` → `collection-filters`

The search page uses the collection sections, so search results look and filter like a collection (Shop all). Searches are limited to products (`type=product`). The product listing itself is `snippets/collection-listing.liquid`, shared by both pages.

### Product (`templates/product.json`)

`product-main` → `product-bundle` → `seo-text` → `faq` → `related-products`

`product-main` holds the breadcrumbs, the gallery (`snippets/product-gallery.liquid`) and an information column of blocks: `_product-title` → `_product-meta` (rating, sold this week, stock) → `_product-price` → `_product-variant-picker` → `_product-buy` → `_product-back-in-stock` → `_product-purchase-options` → `_product-volume-pricing` → `_product-gift-wrap` → `_product-free-gift` → `_product-usps` → `_product-shipping-countdown` → `_product-tabs` → `_product-certificate`. A sticky add-to-cart bar (`snippets/product-sticky-buy.liquid`) appears once the buy button scrolls out of view. Product structured data is output here.

Every colour is a separate product with its own URL (see *Colours* under Store setup). Choosing another value (e.g. a size) re-renders the information column for that variant (`assets/product-info.js`).

- `product-bundle` ("Frequently bought together") reads Search & Discovery's complementary products, else `custom.frequently_bought_together`, else `custom.frequently_bought_together_handles`. Hidden when there are none. The bundle discount is only charged when a matching automatic discount exists.
- `related-products` ("You may also like") shows Shopify's product recommendations as product tiles.
- `_product-gift-wrap` adds a separate gift wrap product chosen in the block settings. Hide that product from lists with `seo.hidden` (see Metafields).
- `_product-back-in-stock` creates a customer tagged `back-in-stock` plus a product/variant tag. Email them from *Customers* when stock returns.
- `_product-free-gift` only shows progress towards the threshold. The gift itself needs a discount or app.

### Cart and 404 (`templates/cart.json`, `templates/404.json`)

Horizon's `main-cart` and `main-404`, followed by `curated-products` with no products picked and the collection set to *All*. The suggestions therefore use the same product tile as the rest of the store, and hidden products such as gift wrap are skipped.

The store uses the cart drawer, and every "View cart" link opens it. Anyone who still opens `/cart` (a typed URL, an old link, or "Return to cart" from checkout) is sent back to the previous page of the store, or the homepage, with the cart drawer open (`snippets/cart-page-redirect.liquid`, rendered in the head of `layout/theme.liquid`). The cart page itself is left in Horizon's style. It still shows without JavaScript and in the theme editor, and is used again when *Cart type* is set to *Page*.

### Journal (`templates/blog.json`)

`page-header` → `featured-article` → `blog-filters` (tag filters, sorting, search, article grid) → `newsletter-signup`

Shopify cannot sort blogs and Liquid cannot read a sort parameter, so `blog-filters` renders every article (up to 250) and `assets/blog-filters.js` sorts them and reveals them in batches.

### Article (`templates/article.json`)

`main-blog-post`: `_blog-post-header` → `_blog-post-byline` → featured image → `_blog-post-content` → `_blog-post-faq` → `_blog-post-author-bio`. `article-sidebar` sits beside it and is sticky from 990px. On smaller screens it moves under the article and `On this page` collapses into the text, before the first h2.

The article text can place components between paragraphs with a marker on its own line: `[product]`, `[images]` and `[cta]`, filled from the metafields below.

### Header and footer groups

`top-bar` and `header` sit in the header group. `footer` sits in the footer group.

The header search fields open `search-drawer`. While typing it fetches `sections/search-drawer-results.liquid` from Shopify's predictive search, with tabs for products, collections and blog posts. Enter goes to the full search page.

Each top-level menu item picks a collection. Its mega menu columns are that collection's `custom.subcategories`, and the links in each column are the subcollection's own `custom.subcategories` (or its first five products when it has none). The menu therefore always matches the subcategories strip on collection pages. Without a collection, or with an empty metafield, the manual column and link blocks are used. The featured collection always takes the last column.

### Reusable on any template

`page-header`, `faq` (horizontal or vertical layout), `seo-text`, `newsletter-signup` and `curated-products` (hand-picked products, or the first products of a collection when none are picked; optional "View all" link).

## Store setup

These are configured in Shopify admin, not in code. Pages still render without them, but they fall back to placeholders or section settings.

### Metaobject definitions

| Type | Fields |
|---|---|
| `faq` | `question` (single-line text), `answer` (rich text) |
| `author` | `name` (single-line text), `image` (file), `bio` (rich text) |
| `article_cta` | `heading`, `text`, `link_label` (single-line text), `link` (URL) |
| `volume_tier` | `label` (single-line text), `quantity` (integer), `discount` (integer, percent) |

### Metafields

| Owner | Key | Type | Used by |
|---|---|---|---|
| Product, collection, article | `custom.faq` | List of `faq` metaobjects | FAQ section (falls back to its own blocks) |
| Collection | `custom.subcategories` | List of collections | Subcategories section, header mega menu (columns, and links per column) |
| Collection | `custom.seo_heading` | Single-line text | SEO text section |
| Collection | `custom.seo_text` | Rich text | SEO text section |
| Product | `custom.seo_heading` | Single-line text | SEO text section (body is the product description) |
| Blog | `custom.subtitle` | Single-line text | Page header subtitle (falls back to the section's own text) |
| Blog | `custom.featured_article` | Blog post | Featured article (falls back to the latest article) |
| Article | `custom.author` | `author` metaobject | Article card, author byline, author bio |
| Article | `custom.faq_heading` | Single-line text | Article FAQ heading (falls back to the block's heading) |
| Article | `custom.related_articles` | List of blog posts | Keep reading (falls back to the blog's latest articles) |
| Article | `custom.product` | Product | `[product]` marker, article sidebar |
| Article | `custom.product_detail` | Single-line text | Extra text in the `[product]` row, e.g. "fits a 14\" laptop" |
| Article | `custom.images` | List of files (images) | `[images]` marker |
| Article | `custom.cta` | `article_cta` metaobject | `[cta]` marker (falls back to the content block's settings) |
| Product | `custom.tab_benefits`, `custom.tab_compare`, `custom.tab_sustainability` | Rich text | Product detail tabs: text of each tab (connected in the theme editor; empty tabs are hidden) |
| Product | `custom.tab_benefits_heading`, `custom.tab_compare_heading`, `custom.tab_sustainability_heading` | Single-line text | Product detail tabs: heading of each tab |
| Product | `custom.volume_tiers` | List of `volume_tier` metaobjects | "Buy more, pay less" (falls back to the tier blocks; add matching automatic discounts) |
| Product | `custom.variant_a`, `custom.variant_b`, `custom.variant_c` | Product (reference) | The other colours of this product (see *Colours*). A pasted product URL also works, but is slower and capped by Shopify at 20 lookups per page |
| Product | `custom.color_name` | Single-line text | Name of this product's colour in the variant picker and swatch labels (falls back to the title); removed from product titles in the mega menu |
| Product | `custom.color_swatch` | Color | Swatch colour of this product in the variant picker and on product cards |
| Product | `custom.frequently_bought_together` | List of products | "Frequently bought together" (when Search & Discovery has no complementary products) |
| Product | `custom.frequently_bought_together_handles` | Single-line text | Same, as comma-separated handles (`keychain-fob, leather-care-kit`); easier to fill through a product CSV import |
| Product | `custom.sold_this_week` | Integer | "Sold this week" label in the rating row (hidden when empty) |
| Product | `seo.hidden` | Integer (Shopify's own) | Set to `1` to keep a product out of collections, search, recommendations and the sitemap, e.g. the gift wrap product |
| Variant | `custom.size_dimensions` | Single-line text | Dimensions under each size value in the variant picker |
| Variant | `custom.size_note` | Single-line text | Note after the selected size, e.g. "fits a 14\" laptop" |
| Product | `reviews.rating`, `reviews.rating_count` | Filled by a review app | Star rating |

### Colours

The template supports two ways to sell a product in several colours. The variant picker, product cards and search results handle both.

**1. One product per colour (used in the demo store).** Every colour gets its own URL and its own page in search results.
1. Create a product per colour, e.g. *Weekday Satchel – Cognac* and *Weekday Satchel – Sand*.
2. On every one of them, fill `custom.variant_a`, `custom.variant_b` and `custom.variant_c` with the colour products, in the order they should appear. A product may list itself; otherwise it is shown first.
3. Give each product a `custom.color_name` (e.g. "Cognac") and a `custom.color_swatch`.

The links are kept per product, so a new colour must be added to every sibling. A product can have at most four colours (itself plus three links).

**2. Colour as a variant option.** Swatch colours then come from Shopify's standard **Color** metaobject (`shopify--color-pattern`). To set one up:
1. Set the product category.
2. Link the variant option to the category's Color metafield.
3. Give each entry in *Content → Metaobjects → Color* a hex colour or image.
4. Assign each colour variant its own image, so hovering a swatch can preview it.

The values must come from Shopify's standard definition. If they come from a self-made "Color" definition, Shopify rejects them.

### Apps and other setup

- **Search & Discovery:** set up the collection filters (Type, Material, Colour, Availability, Price).
- **Trustpilot:** the review widgets are app blocks. Add them in the theme editor: in the hero, and between the products and the SEO text on collection pages.
- **Shopify Email:** an automation that sends the size & fit guide to customers tagged `size-guide` (set by the newsletter signup).
- **Shopify Inbox:** powers the "Chat with us" and "Direct chat" links. Without it, they link to the contact page.
- **Navigation:** the footer columns read menus from *Content → Menus*.

## Known gaps

- **Off-white page background:** the designs use an off-white page background with white cards. There is no palette slot for it yet, so pages are currently white.
- **Horizon sections still in the theme:** Horizon's own sections (e.g. *Product list*, *Featured product*, *Slideshow*) are still available in the theme editor but are not used by any template. Those with products use Horizon's product card, not `product-tile`, so they look different from the rest of the store. Use *Curated products* instead.
- **Colour links per product:** with one product per colour, the `custom.variant_a/b/c` links must be kept on every colour product (see *Colours*).
