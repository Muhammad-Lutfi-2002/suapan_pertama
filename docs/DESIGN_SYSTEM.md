# Suapan Pertama — Design Foundation v1.0

**Codename:** *Rantang & Kain Meja* (Tiffin & Tablecloth)
**Living reference:** `/design-system` — every token, state, and component rendered with real data.
**Source of truth:** `src/index.css` (`@theme`) and `src/components/ui/`.

---

## 1. Identity in one paragraph

Suapan Pertama means "the first bite". The interface behaves like a well-set home dining table: a warm ivory tablecloth, a trusted roasted-brown voice (kluwek-braised dishes, braided mats), terracotta energy (sambal, unglazed clay), and dusty rose as the human touch. Two fresh accents keep the palette cheerful without becoming sweet: **pandan green** for freshness and availability, **saffron** for ratings and gentle warnings.

The signature element is the **logo** — a dark roasted-brown bowl with a spoon carrying the first terracotta bite. It appears once, confidently: as the brand lockup (favicon, header, footer, admin login), as the compact mark next to the stacked `SUAPAN PERTAMA` wordmark, and as the base for the warm brown primary color. The **rantang** (stacked tiffin carrier) stays as the supporting motif for empty states and illustrations. Supporting signatures:

- **Menu stamps** — slightly rotated labels (`Baru`, `Best Seller`, `Promo`, `Habis`) tucked into the photo corner, max one per card.
- **Pill buttons, warm rectangles** — actions are pills; surfaces, inputs, and cards are soft rectangles. This contrast makes "what can be pressed" instantly readable.
- **Terracotta title rule** — a 36 × 3px rounded bar under section headings.
- **Two-tone focus ring** — cream inner ring, terracotta outer ring, visible on both light and roasted-brown surfaces.

We borrow usability standards from Gojek/Grab/Shopee (clear hierarchy, sticky primary action, bottom navigation, honest states) and pair them with the warmth of a premium Indonesian food brand.

---

## 2. Principles

1. **The food photo is the star.** Calm surfaces, generous whitespace, soft warm shadows — never decoration that competes with the dish.
2. **Warm, not overly sweet.** Dusty rose is a touch (badges, soft panels, illustration), never the dominant color.
3. **Shortest path to order.** One roasted-brown primary action per screen, always in thumb reach on mobile.
4. **Mobile-first, honest on every screen.** Designed from 360px: 44px touch targets, bottom navigation for the five main destinations, sticky CTA bars.
5. **Consistent but not identical.** Customer storefront and admin dashboard share tokens and primitives; density and navigation adapt to the task.

---

## 3. Color

All colors are tokens in `src/index.css`. Legacy token names (`canvas`, `ink`, `muted`, `line`, `primary`, `primary-hover`, `tint`, `tint-soft`, `terracotta`) are preserved so existing pages inherit the new palette automatically. `white` is intentionally overridden to warm surface `#FFFDF9`.

### 3.1 Core palette

| Role | Token | Hex | Use |
| --- | --- | --- | --- |
| Brand lead | `primary` | `#4A3729` | Primary buttons, headlines, trust elements (logo brown) |
| Brand hover | `primary-hover` | `#36271B` | Hover / pressed primary |
| Soft brown | `primary-soft` | `#EFE5D8` | Soft buttons, confirmed status |
| Energy | `terracotta` | `#A84A2A` | Active accents, title rules, links, promo |
| Human touch | `rose` | `#C48A86` | Stamps, illustration fills, decorative fills |
| Rose text | `rose-strong` | `#8E5053` | Text/icons on `rose-soft` |
| Rose surface | `rose-soft` | `#F5E2DE` | Soft panels, empty-state medallion |
| Fresh | `leaf` | `#33704F` | Available, verified, paid |
| Fresh text | `leaf-strong` | `#235538` | Text on `leaf-soft` |
| Fresh surface | `leaf-soft` | `#E2F0E7` | Success surfaces |
| Sun | `saffron` | `#D89A2C` | Star fill, stock dots, waiting |
| Sun text | `saffron-strong` | `#855811` | Text on `saffron-soft` |
| Sun surface | `saffron-soft` | `#FBF1D9` | Waiting / warning surfaces |
| Danger | `brick` | `#B33A36` | Errors, destructive actions |
| Danger surface | `brick-soft` | `#FBE8E5` | Error surfaces |
| Info | `info` | `#3E6A8A` | Neutral information, courier states |
| Info surface | `info-soft` | `#E8F1F8` | Info surfaces |

### 3.2 Warm neutrals

| Role | Token | Hex | Use |
| --- | --- | --- | --- |
| Page | `canvas` | `#FAF4E9` | Page background (warm ivory) |
| Surface | `surface` / `white` | `#FFFDF9` | Cards, inputs, dialogs |
| Sunken | `sunken` | `#F3E9DA` | Footer, secondary areas, disabled fields |
| Ink | `ink` | `#2E1D18` | Primary text, overlays (`ink/55`) |
| Muted | `muted` | `#6D594D` | Secondary text, captions |
| Hairline | `line` | `#E6DACA` | Card borders, dividers |
| Strong line | `line-strong` | `#CFBEA6` | Input borders, secondary buttons |

### 3.3 Verified contrast pairs (WCAG AA)

| Foreground | Background | Ratio |
| --- | --- | --- |
| `#2E1D18` ink | `#FAF4E9` canvas | 14.70 : 1 |
| `#6D594D` muted | `#FAF4E9` canvas | 6.02 : 1 |
| `#FFFDF9` white | `#4A3729` primary | 11.06 : 1 |
| `#FFFDF9` white | `#A84A2A` terracotta | 5.62 : 1 |
| `#FFFDF9` white | `#33704F` leaf | 5.79 : 1 |
| `#FFFDF9` white | `#B33A36` brick | 5.78 : 1 |
| `#2E1D18` ink | `#C48A86` rose | 5.61 : 1 |
| `#8E5053` rose-strong | `#F5E2DE` rose-soft | 4.91 : 1 |
| `#235538` leaf-strong | `#E2F0E7` leaf-soft | 7.35 : 1 |
| `#855811` saffron-strong | `#FBF1D9` saffron-soft | 5.49 : 1 |
| `#B33A36` brick | `#FBE8E5` brick-soft | 4.97 : 1 |
| `#3E6A8A` info | `#E8F1F8` info-soft | 5.06 : 1 |

**Not allowed:** white text on `rose` (2.82 : 1) or on `saffron` (2.41 : 1). Use `ink` on rose, and `saffron-strong` for text on saffron-soft. Saffron and leaf are the only tokens used for *fills* (stars, dots) at low contrast; they always sit next to a text label.

### 3.4 Usage ratio

- **60%** ivory + warm surface
- **25%** rose / sand soft surfaces
- **10%** roasted brown
- **5%** terracotta + fresh accents + status

### 3.5 Status mapping (`src/utils/format.ts`)

Order, payment, and delivery status maps now use semantic token classes instead of hard-coded hex utilities:

- Waiting / pending / low stock → `saffron-soft` + `saffron-strong`
- Paid / available / delivered → `leaf-soft` + `leaf-strong` (solid `leaf` for final success)
- Confirmed / courier requested → `primary-soft` + `primary`
- Cooking → `terracotta-soft` + `terracotta-hover`
- Ready / in transit → solid `primary` + white text
- Cancelled / failed → `brick-soft` + `brick`
- Expired → `tint` + `muted`

Status is never color-only: badges pair color with a text label (and a dot where useful).

---

## 4. Typography

Two families only.

| Family | Token | Purpose |
| --- | --- | --- |
| **Newsreader** (variable, 400–700 + italic) | `font-display` / `font-editorial` / `font-serif` | Headlines, page titles, hero, empty-state titles |
| **Plus Jakarta Sans** (variable, 400–800) | `font-sans` | Everything else: body, UI, labels, tables, admin, numbers |
| System mono fallback | `font-mono` | Order numbers, pickup codes, dev-facing specimens |

Plus Jakarta Sans was designed in Jakarta — a fitting, story-driven pairing for an Indonesian home kitchen. `JetBrains Mono` was removed from the font payload; `font-mono` now falls back to the system stack for codes.

### Type scale (tokens in `@theme`)

| Name | Utility | Spec | Use |
| --- | --- | --- | --- |
| Display | `text-display` | Newsreader 500 · clamp 2.6–4.5rem · 1.02 | Hero, once per page |
| Title | `text-title` | Newsreader 600 · clamp 2–3.1rem · 1.06 | Page titles (`.page-title`) |
| Heading | `text-heading` | Newsreader 600 · clamp 1.45–2rem · 1.14 | Section titles |
| Subheading | `text-xl font-bold` | Plus Jakarta Sans 700 · 1.25rem | Card & form-group titles |
| Body | `text-base` | 1rem · 1.55 | Copy |
| Small | `text-sm` | 0.875rem | Hints, captions, labels |
| Kicker | `text-kicker` | 0.75rem · +0.14em · uppercase · 700 | Section labels |
| Price | `text-2xl font-extrabold tabular-nums` | Plus Jakarta Sans 800 | Prices, totals |

Rules: body line-height 1.55, max ~70 characters per line (`max-w-xl`/`max-w-2xl`), `text-wrap: balance` on headings and `pretty` on paragraphs. All prices, quantities, and table numbers use `tabular-nums`. Mobile inputs are forced to 16px to prevent iOS zoom.

---

## 5. Spacing, grid & breakpoints

- **Base unit:** 4px (Tailwind default scale). Documented steps: 1, 2, 3, 4, 5, 6, 8, 10, 12, 16 (4–64px).
- **Section rhythm:** `.section-y` = `clamp(2.5rem, 2rem + 3vw, 4.5rem)`.
- **Container:** `.container-page` = max-width 1200px, centered, 16px gutter on mobile, 24px from `md`. Existing pages using `max-w-[1200px] px-4 md:px-6` match.
- **Grid:** 4 columns (base–sm), 8 columns (md), 12 columns (lg+). Use flexbox for one-dimensional layout; CSS grid for 2D layouts.

| Breakpoint | Min width | Grid | Gutter | Typical behavior |
| --- | --- | --- | --- | --- |
| base | 360px+ | 4 col | 16px | Mobile layout, bottom navigation |
| sm | 640px+ | 4 col | 16px | Product card becomes vertical |
| md | 768px+ | 8 col | 24px | Two-column forms and summaries |
| lg | 1024px+ | 12 col | 24px | Full top navigation, admin sidebar |
| xl | 1280px+ | 12 col | 24px | Content max 1200px |

---

## 6. Radius & elevation

| Token | Value | Use |
| --- | --- | --- |
| `rounded-xs` | 6px | Small tags, checkbox |
| `rounded-sm` | 8px | Menu stamps |
| `rounded-md` | 10px | Small icon tiles |
| `rounded-lg` | 12px | Square badges, thumbnails |
| `rounded-xl` | 16px | Inputs, textareas, note areas |
| `rounded-2xl` | 20px | Cards, panels |
| `rounded-3xl` | 28px | Dialogs, large panels |
| `rounded-pill` | 999px | Buttons, chips, steppers, badges |

Shadows are tinted with ink (`rgba(46, 29, 24, …)`), never pure black:

| Token | Purpose |
| --- | --- |
| `shadow-xs` | Inset-level lift (stepper) |
| `shadow-card` | Resting card |
| `shadow-lift` | Card hover, popover |
| `shadow-cta` | Primary button glow (roasted-brown tint) |
| `shadow-overlay` | Dialog and sheet |

Cards rest on `shadow-card`; hover raises 2px to `shadow-lift` over 200ms.

---

## 7. Iconography

- **Library:** `lucide-react`, one family everywhere.
- **Stroke:** 1.75 (enforced globally via `.lucide { stroke-width: 1.75 }`).
- **Sizes:** 16px inside buttons/badges, 20px in navigation and alerts, 24px for accents.
- **Containers:** circular `primary-soft` tile with `primary` icon for categories; circular tone-soft tile for alerts and toasts.
- **Accessibility:** decorative icons are `aria-hidden`; icon-only buttons use `IconButton` (requires `label`, renders `aria-label` + `title`). Icons never replace visible text for status.

---

## 8. Motion

| Duration | Value | Use |
| --- | --- | --- |
| instant | 100ms | Press feedback |
| fast | 150ms | Hover color/border |
| base | 220ms | Dialog, fade, tab |
| slow | 320ms | Sheets, sliding panels |
| slower | 480ms | Hero entrance, stagger |

Easings (Tailwind utilities generated from `--ease-*`): `ease-out-soft` (enter, hover), `ease-in-soft` (exit), `ease-snap`, `ease-spring` (badge pop).

Rules:
- Animate `transform` and `opacity` only.
- One choreographed moment per view (the homepage hero). Everywhere else: quiet transitions.
- Press feedback scales to 0.98; no layout shifts.
- `prefers-reduced-motion: reduce` disables animation/transition globally. GSAP hooks also check `prefersReducedMotion()`; Framer Motion respects `MotionConfig reducedMotion="user"`.
- Built-in utilities: `animate-fade-up`, `animate-fade-in`, `animate-toast-in`, `animate-pop`, `animate-shimmer`, `animate-spin`.

---

## 9. Component architecture

Primitives live in `src/components/ui/` and are exported from `src/components/ui/index.ts`. They are presentational, variant-driven (CVA + `tailwind-merge`), and read design tokens only.

| Component | File | API highlights |
| --- | --- | --- |
| `Button`, `ButtonLink`, `IconButton`, `buttonVariants` | `Button.tsx` | `variant`: primary / secondary / soft / ghost / danger / marketplace / link · `size`: sm(36) / md(44) / lg(52) / icon(44) / icon-sm(36) · `fullWidth`, `loading` (spinner + `aria-busy`, blocks double click) |
| `Badge`, `Stamp` | `Badge.tsx` | `tone`: neutral / primary / terracotta / rose / leaf / saffron / brick / info · `variant`: soft / solid · `size`, `dot`, `icon`. `Stamp` = menu label, tones primary / terracotta / saffron / ink / rose |
| `Card` | `Card.tsx` | `tone`: surface / canvas / tint / burgundy (roasted-brown fill) / rose · `padding`: none / sm / md / lg · `interactive` (hover lift) |
| `Field`, `Input`, `Textarea`, `Select`, `Checkbox` | `Field.tsx` | `Field` renders label (required `*` with SR text, optional label), hint/success/error (`role="alert"`), `fieldErrorId()` / `fieldHintId()` helpers. Inputs stretch 44px, `aria-[invalid=true]` → brick border. `Select` includes chevron. `Checkbox` wraps label + hint |
| `Chip`, `ChipRail` | `Chip.tsx` | Selectable filter pill (`aria-pressed`), optional icon/count. `ChipRail` = horizontal scroll rail on mobile, wrapping on desktop |
| `SegmentedTabs` | `Tabs.tsx` | Accessible `tablist` with arrow / Home / End navigation, roving tabindex, spring pill indicator (`motion` `layoutId`) |
| `QuantityStepper` | `QuantityStepper.tsx` | `value`, `min`, `max`, `onChange`, `itemLabel`, `size` sm/md, `disabled`. Group + per-button aria labels, `aria-live` count, auto-disabled at bounds |
| `Price` | `Price.tsx` | `amount`, optional `originalAmount` (strikethrough), `size` sm–xl, `tone` default / inverse / accent / muted, `tabular-nums` |
| `Dialog` | `Dialog.tsx` | `variant`: center / sheet-right / sheet-bottom · `size` sm/md/lg · `title`, `description`, `footer`. Portal, `aria-modal`, labelled by title, focus trap + restore, Escape / backdrop close, body scroll lock, spring sheets |
| `Alert` | `Alert.tsx` | `tone`: info / success / warning / danger / neutral, optional `title`, `action`, custom `icon`; `role="alert"` for danger, otherwise `status` |
| `Skeleton` | `Skeleton.tsx` | Warm shimmer block (`.skeleton`). `PageLoader` composes it |
| `SectionHeading` | `SectionHeading.tsx` | `kicker`, `title` (h1/h2/h3), `description`, `action`, `align`, `id`; renders terracotta rule |
| `EmptyState` | `EmptyState.tsx` | Rantang medallion, title, description, optional action |

### Interaction states (all primitives)

- **Default** — token colors; strong hairline borders.
- **Hover** — color darkens or border becomes primary; interactive cards lift 2px. 150–200ms.
- **Focus-visible** — two-tone ring: `outline: 2px solid surface; outline-offset: 2px; box-shadow: 0 0 0 4px terracotta`. Defined unlayered so utilities cannot suppress it.
- **Active** — global button press `scale(0.98)`.
- **Disabled** — 50% opacity, `pointer-events: none`, `cursor-not-allowed`.
- **Loading** — spinner + `aria-busy`, label stays, click suppressed.
- **Invalid** — brick border + icon + message linked via `aria-describedby`.
- **Selected** — solid roasted-brown fill with white text (chips, tabs) or soft brown surface (navigation).

---

## 10. Domain components on the foundation

- **`ProductCard`** (`src/components/customer/ProductCard.tsx`) — rebuilt on `Button`, `QuantityStepper`, `Price`, `Stamp`. Photo 4:3 on desktop / horizontal on mobile, max one stamp, category + rating row, two-line title, stock dot + label, Add → Stepper swap. Behavior preserved: same cart lookup, note-less line merge, stock cap, removal at zero.
- **`ConfirmModal`** (`src/components/common/ConfirmModal.tsx`) — same public props; now renders through `Dialog` + `Field`/`Textarea` + `Button`. Gains focus trap, focus restore, scroll lock, labelled description.
- **`ToastContainer`** (`src/components/common/ToastContainer.tsx`) — token colors, circular tone-soft icon, `role="status"`, `animate-toast-in`. Auto-dismiss unchanged (~3.8s).
- **`PageLoader`** — `Skeleton` based with `role="status"`, `aria-busy`.
- **`BrandLogo` / `BrandMark` / `BrandLockup`** — `BrandMark` renders the bowl-and-spoon logo mark (`/images/logo-mark.png`); `BrandLogo` pairs it with the stacked uppercase wordmark `SUAPAN` / `PERTAMA` in Plus Jakarta Sans Semibold with 0.2em tracking; `BrandLockup` renders the full logo artwork (`/images/logo-lockup.png`) for roomy brand blocks (footer tile, admin login, design-system card). `compact` prop preserved.
- **`Rantang`** — refined illustration matching the seal; used in empty states (cart, orders, `EmptyState`).

---

## 11. Navigation patterns

- **Customer desktop:** sticky top bar (warm surface 90% + blur): brand, five text links, search toggle, cart with count badge, orders link, account button. Active link is roasted brown with underline.
- **Customer mobile:** compact top bar (brand, search, cart, menu) + fixed bottom navigation with five destinations: Beranda, Menu, Keranjang, Pesanan, Akun. Active state = roasted-brown text + terracotta top indicator (spring `layoutId`). Cart badge pops on change.
- **Cart pill:** when the cart has items on home/menu/today's menu, a roasted-brown bar sits above the bottom navigation linking to `/cart`.
- **Admin:** 252px sidebar (collapsible to 72px), grouped by task (Ringkasan, Operasional, Katalog, Keuangan, Pemasaran & Konten, Pelanggan & Sistem), active = soft brown surface + primary text; top bar with breadcrumb, store open/closed toggle, account.
- **Design System:** sticky header + sticky table of contents (desktop) / horizontal chip rail (mobile).

---

## 12. Forms

- Label above the control, always visible. Required fields show `*` plus SR-only "(wajib diisi)"; optional fields show "Opsional".
- Height 44px (`h-11`), `rounded-xl` (16px), white surface, hairline border; focus turns border roasted brown plus the global focus ring.
- Errors: brick border, inline icon + message (`role="alert"`), linked with `aria-describedby`. Success: leaf check message.
- Special controls: `QuantityStepper`, slot chips (`Chip`), voucher input with apply button, notes with character counter.
- Mobile inputs use 16px text to prevent zoom-on-focus.

---

## 13. Notifications & modals

- **Toast:** top-center on mobile, bottom-right on desktop; includes tone icon in a soft circle, message, close button; `aria-live="polite"`.
- **Inline Alert:** 4 tones + neutral; title in tone-strong, body ink.
- **Dialog (center):** bottom-sheet-like on mobile (rounded top, full width), centered on `sm+`; max height 92dvh with internal scroll; footer actions stack on mobile with the primary button on top (`flex-col-reverse`) and align right on desktop.
- **Sheets:** `sheet-right` for cart preview; `sheet-bottom` for slot pickers and quick choices. Spring slide, backdrop `ink/55` + 2px blur.
- All dialogs: focus moves inside on open, Tab cycles, Escape closes, focus returns to trigger, body scroll locked.

---

## 14. Responsive behavior

- Mobile-first: base styles target 360px; `sm:` / `md:` / `lg:` / `xl:` enhance.
- Product grid: horizontal card on mobile → vertical card from `sm`.
- Admin tables scroll horizontally inside rounded containers rather than breaking layout.
- Sticky CTA bar (`.cta-bar`) sits above bottom nav below `lg`, and footer gets extra bottom padding via `body:has(.cta-bar) footer`.
- Touch targets: 44px minimum (buttons md/lg/icon, inputs, chips 40–44px, stepper 40–44px).
- Only the homepage runs an orchestrated GSAP scroll sequence; other pages keep light motion.

---

## 15. Accessibility standards

- WCAG AA contrast minimum (4.5:1 text, 3:1 meaningful graphics). Verified pairs listed in §3.3.
- Focus is always visible via the two-tone ring; skip link on the Design System page.
- Semantic landmarks (`header`, `nav`, `main`, `footer`, `section` + `aria-labelledby`), one `h1` per page.
- Labels for all inputs; `aria-invalid` + `aria-describedby` for errors; `role="alert"` on messages.
- Dialogs: `role="dialog"`, `aria-modal`, labelled & described, focus trap, restore.
- Live regions: toasts (`aria-live="polite"`), stepper count (`aria-live="polite"`).
- Status never color-only.
- Reduced motion respected globally.
- Screen-reader-only text (`sr-only`) for icon buttons, rating suffix, required markers.

---

## 16. Do / Don't

| Do | Don't |
| --- | --- |
| Use `bg-white` (warm surface) for cards and `bg-canvas` for pages | Use pure white or cool grays |
| Put white text only on `primary`, `terracotta`, `leaf`, `brick`, `info` | Put white text on `rose` or `saffron` |
| One roasted-brown primary action per view | Stack two primary buttons side by side |
| One menu stamp per card | Cover food photos with multiple badges |
| Use tokens for new UI | Hard-code hex utilities in new components |
| Use `font-editorial` for headlines only | Set body copy in serif or below 14px |

---

## 17. Implementation map

```
src/
├─ index.css                    # @theme tokens, base layer, utilities, motion
├─ design/tokens.ts             # Documentation data for /design-system + docs
├─ lib/cn.ts                    # clsx + tailwind-merge
├─ components/
│  ├─ ui/                       # Reusable primitives (barrel: index.ts)
│  ├─ common/
│  │  ├─ BrandLogo.tsx          # BrandMark + BrandLogo (redesigned)
│  │  ├─ Rantang.tsx            # Tiffin motif (refined)
│  │  ├─ ConfirmModal.tsx       # Now Dialog-based
│  │  ├─ ToastContainer.tsx     # Tokenized
│  │  └─ PageLoader.tsx         # Skeleton-based
│  ├─ customer/ProductCard.tsx  # Rebuilt on primitives
│  └─ design-system/            # Specimen sections for the living guide
├─ pages/DesignSystemPage.tsx   # Route: /design-system
└─ utils/format.ts              # Status maps → token classes
public/images/logo-mark.png     # Logo mark (bowl + spoon)
public/images/logo-lockup.png   # Full logo lockup
public/favicon.png              # Brand mark (64px)
public/apple-touch-icon.png     # Brand mark on cream tile (180px)
docs/brand/logo-suapan-pertama.png  # Original supplied logo artwork
docs/DESIGN_SYSTEM.md           # This document
```

### Preserved functionality

- All routes, contexts, cart/checkout/payment/tracking/admin logic are untouched.
- Legacy token names remain valid; global radius/shadow/color/font changes apply across existing pages without rewrites.
- `ConfirmModal`, `BrandLogo`, `Rantang`, `ProductCard`, `ToastContainer`, `PageLoader` keep their original public APIs.
- Dependencies added: `clsx`, `tailwind-merge`, `class-variance-authority` (UI utilities only).

### Intentionally not done in this phase

- Page-level layout redesigns (checkout, payment, tracking, profile, catalog, admin, homepage sections) are deferred. They now inherit tokens, type, radii, and shared components; individual layouts should be refactored onto the new primitives in the next phase.
- No dark theme: the product is a light, warm brand experience.
- Legacy hard-coded hex utilities remaining in older page markup (e.g. status colors baked into admin tables) should be replaced with token classes as those pages are revisited.
