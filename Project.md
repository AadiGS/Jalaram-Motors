# Catalog Site — Project.md

## 1. Project Overview

A catalog website for a dealer network that lists products (primary use-case: cars) and other items (accessories, insurance, services, etc.). Business users manage the catalog through an Admin Panel. Customers browse without signing in and can enquire about products. Dealers can have multiple showrooms and tag products to showrooms. Media (images & videos) are attached to products. The system tracks recent product views in cache (per anonymous user session) and shows a "recently viewed" widget if present.

This version adds: OAuth-protected API surface for all endpoints, a Marketing/Sponsored API that returns randomized active products with media for sponsored content, and related security & rate-limiting rules.

---

## 2. Core Objectives (updated)

- Require OAuth 2.0 on all API endpoints to prevent unauthenticated mass-calling from external systems.
- Provide a restricted Marketing API to feed a controlled/randomized set of active products for sponsored/social content.
- Ensure admin control over OAuth clients, scopes and rate-limits; whitelist marketing clients as needed.
- Keep `Project.md` as canonical reference.

---

## 3. Target Users / Roles (security additions)

- **OAuth Clients**: third-party marketing tools and integrations — must be registered and assigned scopes/rate-limits.
- **Super Admin**: manages OAuth clients, scopes, and whitelists.
- **Branch / Business / System users** remain as previously defined.

---

## 4. High-level Features (security & marketing additions)

- OAuth 2.0 support (Client Credentials & Authorization Code where needed).
- Central OAuth management in Admin UI: register clients, set allowed scopes, rate-limits, allowed IPs and allowed redirect URIs for auth-code flows, rotate client secrets.
- Token introspection and revocation endpoints for server-to-server checks.
- Rate-limiting enforcement per OAuth client and per IP.
- Marketing API endpoints that return randomized active products (with media and minimal metadata), with configurable response size and filtering by branch/category; responses must be cacheable, signed and subject to strict rate-limits and scopes.

---

## 5. Data Model Additions (OAuth & marketing)

Add the following entities in addition to prior data model:

- **OAuthClient**
  - id, name, client_id, client_secret_hash, client_type (CONFIDENTIAL / PUBLIC), grant_types (CLIENT_CREDENTIALS, AUTH_CODE, REFRESH_TOKEN), redirect_uris (for auth-code), scopes (array), rate_limit_per_minute, allowed_ips (array), active (bool), created_at, updated_at

- **AccessToken**
  - id, oauth_client_id, token_hash, scopes, expires_at, revoked (bool), created_at

- **RefreshToken**
  - id, oauth_client_id, token_hash, expires_at, revoked (bool), created_at

- **OAuthAudit**
  - id, oauth_client_id, action (TOKEN_ISSUED, TOKEN_REVOKED, FAILED_AUTH), ip, user_agent, created_at, metadata

- **MarketingRequestLog**
  - id, oauth_client_id, endpoint, params (JSON), response_count, ip, created_at

Notes:

- Client secrets and tokens MUST be stored hashed.
- All OAuth actions must be auditable in `OAuthAudit`.

---

## 6. OAuth 2.0 Design & Security Requirements

- Support at minimum:
  - **Client Credentials Grant** — for server-to-server integrations (marketing, partners).
  - **Authorization Code + PKCE** — for user-facing integrations if needed later.
  - **Refresh Tokens** — for longer lived integrations where applicable.

- Scopes:
  - Define fine-grained scopes like `products.read`, `products.marketing`, `banners.read`, `enquiries.write` etc.
  - Marketing API requires a specific scope, e.g., `products.marketing`.

- Token lifecycle:
  - Short TTL access tokens (e.g., 5–60 minutes) and controlled refresh policy.
  - Ability to revoke tokens.

- Client registration:
  - Admin can create OAuth clients, set allowed scopes, set allowed IPs, set per-client rate limits, and set allowed redirect URIs for auth-code.

- Token introspection:
  - Implement introspection endpoint for services to validate tokens. Introspection responses limited to scopes, client_id, expires_at.

- Throttling & rate-limits:
  - Apply per-client and global limits at API gateway or application level.
  - Marketing clients should have stricter rate-limits and burst control.

- Secret rotation:
  - Ability to rotate client_secret and revoke old secrets.

- Auditing:
  - Record all token issuance and revocation events.

---

## 7. Marketing / Sponsored Content API (requirements)

- Purpose: provide a secure, rate-limited endpoint that returns a random set of **active** products (with primary media and brief metadata) for use as sponsored content on marketing or social media platforms.

- Endpoint (suggested):
  - `GET /api/marketing/sponsored?count=<n>&branch_ids=<csv>&category_ids=<csv>&exclude_product_ids=<csv>&seed=<optional>`

- Query params:
  - `count` (integer) — desired number of products (limit enforced by server, default e.g., 10, max e.g., 50).
  - `branch_ids` — optional filter to pick products only from specific branches (or `ALL`).
  - `category_ids` — optional filter to pick only certain categories.
  - `exclude_product_ids` — exclude list.
  - `seed` — optional seed for deterministic pseudo-random results (useful for reproducible campaigns).
  - `locale` / `region` — optional, to favor products popular in a region.

- Response:
  - Array of product cards with fields:
    - `product_id`, `title`, `short_description`, `price` (if visible), `primary_image_url`, `thumbnail_url`, `category`, `branch_id`, `product_detail_url` (signed short-living), `available_until` (if any), `inventory_type`, `is_enquirable` (bool), `flags` (active small list), `share_token` (optional).
  - `metadata` about the response: `count_requested`, `count_returned`, `seed_used`, `timestamp`, `cache_ttl_seconds`.

- Constraints & Behavior:
  - Only **active** and **publicly visible** products are eligible (respect `hide_until_launch`, `available_until`, `on_hold` and `sold` visibility policy).
  - Media URLs returned should be CDN URLs; ideally signed short-lived URLs if required by business.
  - The response must not leak personal data or internal admin fields.
  - Responses should be cacheable (CDN-friendly) with a defined TTL (e.g., 5–60 seconds) and caching headers. Also log marketing requests in `MarketingRequestLog`.
  - Access to this endpoint requires `products.marketing` scope or equivalent in OAuth token.
  - Apply stricter per-client rate-limits and global rate-limits. Block clients exceeding allowed thresholds and record in `OAuthAudit`.
  - Optionally restrict marketing clients to specific branches/categories via client configuration.

- Implementation hints:
  - For randomness: use a server-side pseudo-random selection with optional seed parameter. When `seed` is provided, return deterministic selection for reproducible campaigns.
  - Ensure pagination/backfill is possible if `count` > available products — respond with `count_returned` < `count_requested`.
  - Support a lightweight JSON schema so marketing systems can readily ingest.
  - Include small image size variants for social cards.

---

## 8. API Security & Gateway Recommendations

- Front the API with an API Gateway (e.g., AWS API Gateway, Kong, or similar) that enforces:
  - TLS-only traffic.
  - OAuth token validation (delegated introspection or JWT verification).
  - Rate-limiting per client_id and per IP with configurable burst limits.
  - IP allow-lists and block-lists (admin-managed).
  - Caching for GET endpoints (with respect to auth and cache headers).
  - Logging of requests (sufficient for analytics & security).

- Validate scopes at gateway or application layer prior to serving data.
- For marketing endpoints, enforce whitelisting and stricter throttles.

---

## 9. Audit, Logging & Monitoring (security additions)

- Log all OAuth actions (token issue, revoke, failed attempts).
- Log marketing API calls in `MarketingRequestLog` including client_id, params and response_count.
- Monitor per-client usage and alert when thresholds approach configured limits.
- Expose admin UI to view per-client usage graphs, recent blocks, and to revoke clients.

---

## 10. Acceptance Criteria (security + marketing)

- All API endpoints require a valid OAuth access token. Requests with missing or invalid tokens return 401.
- OAuth clients can be created in Admin UI with scopes and per-client rate limits. Super Admin can rotate client secret.
- A marketing client with `products.marketing` scope can successfully call `GET /api/marketing/sponsored?count=5&branch_ids=...` and receive up to 5 active products with images.
- Marketing responses contain only public product metadata and CDN image URLs; tokens/PII not leaked.
- Responses are cacheable per returned `cache_ttl_seconds` and respect rate limits. Excess calls result in 429 and are audited.
- Marketing API honors branch and category filters and respects product visibility (coming soon/archived/on-hold/sold visibility configuration).
- Client secrets and tokens stored hashed; token usage is auditable.

---

## 11. Feature-by-feature Implementation Plan (additions)

Add the following items to the plan for implementation ordering:

1. Design OAuth data model, admin UI for OAuthClient management, and seed default super-admin with rights to manage OAuth.
2. API Gateway integration plan: token validation, scope enforcement, rate-limiting.
3. Implement Client Credentials flow (token endpoint), AccessToken storage, introspection and revocation endpoints.
4. Marketing API: secure endpoint implementation with selection algorithm (randomized + seed), response schema, caching headers, logging to `MarketingRequestLog`.
5. Add per-client rate-limit enforcement and admin dashboard for usage.
6. QA: security testing (token misuse, rate-limit bypass), performance testing for marketing endpoint under load.
7. Monitoring & alerting for OAuth abuses and marketing endpoint spikes.
8. Documentation: Admin docs for creating/whitelisting marketing clients and developer docs for marketing API usage and sample code.

---

## 12. Developer Notes & Decisions to be made later (security)

- Decide whether to issue JWT access tokens (signed) or opaque tokens with introspection. (JWT reduces gateway introspection calls; opaque tokens can be revoked server-side immediately.)
- Decide token TTL and refresh policy (balance security vs convenience).
- Decide maximum allowed `count` for marketing endpoint and default TTL for returned CDN URLs.
- Decide if marketing responses should include signed product detail links or a short-lived share_token; prefer share_token to control redirection when product becomes unavailable.
- Decide per-client defaults for allowed branches/categories.
- Decide monitoring/alerting thresholds for per-client usage.

---

## 13. How to use this file

- Always consult `Project.md` before implementing features.
- For OAuth or marketing related changes, update this file and include reason and date of change.
- Proceed feature-by-feature per Section 11. When ready for coding, request the next specific feature and include language/framework preferences.

## 14. UI/UX Enhancements & Additional Features

### 14.1. Site Branding & Identity

**Dynamic Tab Titles:**
- Customer Site: Use site name from settings as browser tab title
- Admin Site: Prefix with "Admin - " + site name from settings

**Favicon:**
- Settings page must include company logo upload
- Logo serves as favicon for both customer and admin sites
- Support common formats: PNG, ICO, SVG

### 14.2. Dealer Management Enhancements

**Dealer Logos:**
- Add logo upload field to dealer entity
- Logo displayed when dealer is selected in customer site
- Support standard image formats (PNG, JPG, SVG)

**Dealer Selector (Customer Site):**
- Display dealer dropdown in top-right corner
- Show ONLY if more than one dealer is active
- If single dealer active, no dropdown shown
- Admin panel must have "default dealer" setting
- Selected dealer persists in user session
- Logo and contact info update based on selected dealer

### 14.3. Advanced Filtering (Customer Site)

**Category Filter:**
- Display categories in nested/hierarchical form (matching admin panel structure)
- Collapsible tree structure for parent/child categories
- Show product count per category

**Attribute Filters:**
- Dynamically generate filters for attributes with `allow_filter = true`
- Render appropriate input types based on attribute value type:
  - Text: checkboxes for distinct values
  - Number: range slider
  - Boolean: toggle/checkbox
- Display attribute display name as filter label

**Price Range Filter:**
- Dynamic min/max based on currently listed products
- If filters applied, recalculate range based on filtered results
- Slider UI with manual input option
- Format prices according to site currency settings

### 14.4. Search Redesign

**Simple Search Bar:**
- Single search bar positioned directly below site name/logo
- Remove current large search section
- Auto-complete suggestions (optional enhancement)
- Search across: product name, description, SKU
- Maintain search term in URL for shareability

### 14.5. Image Carousel

**Configuration (Admin Settings):**
- Enable/disable carousel toggle
- Upload multiple carousel images
- Set display order/sequence (drag-and-drop reordering)
- Configure transition delay (in seconds)
- Set active/inactive status per image

**Display (Customer Site):**
- Position: below search bar, above product listings
- Single image: display as static banner (no carousel controls)
- Multiple images: auto-rotating carousel with navigation dots
- Responsive sizing
- Optional: click-through URLs per image

### 14.6. Footer Enhancements

**Copyright Section:**
- Configurable text in admin settings
- Default: "© {YEAR} {SITE_NAME}. All rights reserved."
- Support HTML formatting

**Dealer Contact Information:**
- Display selected dealer's name and address
- Phone number, email (if configured)
- Updates dynamically when dealer selection changes

**Site Credits ("Created & Hosted By"):**
- Admin settings for:
  - Provider logo upload
  - Provider name
  - Provider contact details (phone, email, website)
- Display in footer bottom section
- Optional: make entire section hideable via settings

### 14.7. About Us Page

**Dealer-Specific Content:**
- Each dealer has own About Us content
- Admin panel: rich HTML editor for About Us content (per dealer)
- Customer site: display About Us for currently selected dealer
- Add "About Us" link to customer site main menu
- Support full HTML with images, links, formatting

**Content Management (Admin):**
- Navigate to Dealer → Edit → About Us tab
- WYSIWYG HTML editor (e.g., TinyMCE, Quill, or CKEditor)
- Preview mode
- Save as HTML in database (sanitize to prevent XSS)

---

## 15. Updated Data Model Changes

**Settings Table (additions):**
- `site_name` (string)
- `company_logo_url` (string, path to uploaded logo)
- `carousel_enabled` (boolean, default: false)
- `carousel_delay_seconds` (integer, default: 5)
- `copyright_text` (text, HTML allowed)
- `site_provider_name` (string)
- `site_provider_logo_url` (string)
- `site_provider_contact` (JSON: {phone, email, website})
- `default_dealer_id` (UUID, FK to dealers)

**Dealers Table (additions):**
- `logo_url` (string, path to uploaded logo)
- `about_us_html` (text, rich HTML content)
- `contact_name` (string)
- `contact_address` (text)
- `contact_phone` (string)
- `contact_email` (string)

**Carousel Images Table (new):**
- `id` (UUID, PK)
- `image_url` (string, required)
- `display_order` (integer)
- `active` (boolean, default: true)
- `link_url` (string, optional click-through URL)
- `alt_text` (string)
- `created_at`, `updated_at`

**Category Attributes (update):**
- Ensure `allow_filter` (boolean) field exists
- Default: false

---

## 16. Implementation Priority

### Phase 1 - Core Settings & Branding
1. Settings page enhancements (site name, logo upload)
2. Dynamic tab titles and favicon
3. Dealer logo upload
4. Default dealer setting

### Phase 2 - Dealer Selector & Footer
5. Dealer selector component (customer site)
6. Footer sections (copyright, dealer contact, site credits)
7. Session-based dealer selection persistence

### Phase 3 - Filtering & Search
8. Nested category filter sidebar
9. Dynamic attribute filters
10. Price range filter
11. Simplified search bar

### Phase 4 - Carousel & Content
12. Carousel settings and image upload
13. Carousel display component
14. About Us page and HTML editor integration

---

## 17. Change Log

- 1.4 — Added comprehensive UI/UX enhancements: dynamic site branding, dealer management features, advanced filtering, search redesign, image carousel, enhanced footer, and dealer-specific About Us pages. Updated data model to support new features.

- 1.3 — Added OAuth 2.0 requirements and data model, OAuth client management, API gateway & rate-limiting guidance, Marketing/Sponsored API with response schema and constraints, logging/auditing for OAuth & marketing requests, acceptance criteria and implementation plan entries.

