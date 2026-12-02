---
name: Terracotta Editorial
colors:
  surface: '#fbf9f6'
  surface-dim: '#dbdad7'
  surface-bright: '#fbf9f6'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f0'
  surface-container: '#efeeeb'
  surface-container-high: '#eae8e5'
  surface-container-highest: '#e4e2df'
  on-surface: '#1b1c1a'
  on-surface-variant: '#58423b'
  inverse-surface: '#30312f'
  inverse-on-surface: '#f2f0ed'
  outline: '#8b716a'
  outline-variant: '#dfc0b7'
  surface-tint: '#a63b15'
  primary: '#932e07'
  on-primary: '#ffffff'
  primary-container: '#b4451f'
  on-primary-container: '#ffe4dc'
  inverse-primary: '#ffb59e'
  secondary: '#2a6864'
  on-secondary: '#ffffff'
  secondary-container: '#b0eee8'
  on-secondary-container: '#306e6a'
  tertiary: '#6c4b00'
  on-tertiary: '#ffffff'
  tertiary-container: '#8b6100'
  on-tertiary-container: '#ffe6c1'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbd0'
  primary-fixed-dim: '#ffb59e'
  on-primary-fixed: '#3a0b00'
  on-primary-fixed-variant: '#842500'
  secondary-fixed: '#b0eee8'
  secondary-fixed-dim: '#95d2cc'
  on-secondary-fixed: '#00201e'
  on-secondary-fixed-variant: '#06504c'
  tertiary-fixed: '#ffdeaa'
  tertiary-fixed-dim: '#f5bd58'
  on-tertiary-fixed: '#271900'
  on-tertiary-fixed-variant: '#5f4100'
  background: '#fbf9f6'
  on-background: '#1b1c1a'
  surface-variant: '#e4e2df'
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 48px
    fontWeight: '600'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Playfair Display
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Playfair Display
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system supports **RutaViva**, an editorial and warm cultural tourism web application for León, Guanajuato, Mexico. It pairs the tactile warmth of regional craftsmanship—terracotta, limestone, and gold—with the clarity of a modern digital travel guide.

The target audience includes cultural travelers, weekend explorers, and architecture or gastronomy enthusiasts seeking curated routes, neighborhood stories, and local discoveries. The interface should evoke a sense of unhurried discovery, authenticity, and grounded hospitality.

The visual language blends **Minimalism** with **Editorial** structure:
- **Generous Whitespace:** Ample breathing room around photography, route cards, and long-form cultural narratives.
- **Warm Neutrality:** Sun-baked off-white surfaces and crisp white cards create a calm, paper-like reading environment.
- **Refined Typography:** High-contrast serif headlines establish editorial authority, balanced by clean, legible sans-serif UI copy.

## Colors

The palette is anchored in a warm, light-mode canvas inspired by León's historic architecture and artisanal heritage.

- **Background & Surfaces:** The page canvas uses warm off-white (`#F7F5F2`), while elevated cards, modals, and input fields sit on pure white (`#FFFFFF`). Structural dividers and 1px borders use `#E6E1DA`.
- **Primary (`#B4451F`):** Terracotta serves as the primary action color for key CTAs, active route indicators, and focus rings, darkening to `#96381A` on hover.
- **Secondary (`#1F5F5B`):** Deep teal provides a grounded, complementary accent for secondary actions, map markers, and cultural category highlights.
- **Tertiary (`#D9A441`):** Warm gold is reserved for subtle editorial badges, ratings, and curated highlights.
- **Typography:** Primary text uses deep charcoal-brown (`#231F1C`) for high-contrast readability, while secondary metadata and captions use muted warm gray (`#6B625A`).
- **Semantic States:**
  - **Success:** `#12754B` text/iconography on `#E6F4EC` tint.
  - **Danger:** `#B42318` text/iconography on `#FDECEA` tint.

## Typography

The typographic hierarchy pairs the editorial warmth of **Playfair Display** (semibold, `600`) for all display and section headings with **Inter** for body copy, navigation, buttons, and metadata.

- **Base Body:** Set at `15px` (`body-md`) with a `24px` line height to ensure comfortable reading across route descriptions and cultural essays.
- **Labels & Eyebrows:** `label-md` (`13px`) and `label-sm` (`11px`) are rendered in uppercase with `0.02em` to `0.04em` letter spacing for category tags, neighborhood names, and form labels.
- **Responsive Scaling:** Display and large headline styles scale down on mobile viewports (`< 640px`) using their `-mobile` counterparts to preserve hierarchy without overwhelming smaller screens.

## Layout & Spacing

This design system uses a **12-column fluid grid** anchored to an **8px (`0.5rem`) spacing rhythm** and generous whitespace.

- **Desktop (`>= 1024px`):** 12-column grid with `24px` (`1.5rem`) gutters and a maximum container width of `1200px` centered on the `#F7F5F2` canvas. Editorial essays and route details typically span 8 columns, while curated card grids use 3-column (`4-col` each) or 2-column (`6-col` each) layouts.
- **Tablet (`640px – 1023px`):** 8-column grid with `24px` gutters and `24px` outer margins. Card grids reflow to 2 columns.
- **Mobile (`< 640px`):** 4-column grid with `16px` (`1rem`) gutters and `16px` outer margins. All multi-column card grids stack into a single column with `16px`–`24px` vertical gaps.

## Elevation & Depth

Depth is conveyed through **subtle tonal contrast** and **low-opacity ambient shadows** rather than heavy drop shadows.

- **Surface Hierarchy:** The `#F7F5F2` page background sits at the base level, while `#FFFFFF` cards and interactive containers rise above it.
- **Borders & Dividers:** Structural separation relies on crisp `1px` borders in `#E6E1DA` to define card edges, list dividers, and input boundaries.
- **Ambient Shadow:** Elevated cards and floating elements use a delicate, warm-tinted shadow (`0 1px 2px rgba(35, 31, 28, 0.06)`) that grounds them softly without creating visual heaviness.

## Shapes

The shape language balances soft, approachable geometry with editorial structure:

- **Cards & Inputs:** `10px` border radius for route cards, media containers, and form inputs.
- **Buttons:** `8px` border radius for primary, secondary, and ghost buttons.
- **Chips & Badges:** Full pill shape (`999px` border radius) for category filters, neighborhood tags, and status badges.

## Components

- **Buttons:** `8px` border radius, `Inter` `14px` medium (`500`) text. Primary buttons use `#B4451F` fill with `#FFFFFF` text, transitioning to `#96381A` on hover. Secondary buttons use `#1F5F5B` fill or a `1px` `#E6E1DA` outline on `#FFFFFF` with `#231F1C` text.
- **Chips:** Pill-shaped (`999px`), `13px` uppercase `Inter` semibold with `0.02em` tracking. Unselected chips sit on `#FFFFFF` with a `1px` `#E6E1DA` border; active filter chips use `#1F5F5B` or `#B4451F` fills with `#FFFFFF` text.
- **Cards:** `#FFFFFF` surface, `10px` border radius, `1px` `#E6E1DA` border, and `0 1px 2px rgba(35, 31, 28, 0.06)` shadow. Generous internal padding (`24px`) frames `Playfair Display` titles, `Inter` summaries, and `999px` category chips.
- **Input Fields:** `#FFFFFF` background, `10px` border radius, `1px` `#E6E1DA` border, and `15px` `Inter` text. On focus, the border transitions to `#B4451F` with a subtle terracotta focus ring.
- **Lists:** Clean vertical stacks separated by `1px` `#E6E1DA` dividers with `16px` vertical padding, ideal for itinerary stops, walking route steps, and opening hours.
- **Checkboxes & Radio Buttons:** `1px` `#E6E1DA` borders on `#FFFFFF` surfaces; checked states fill with `#B4451F` and `#FFFFFF` indicators.
- **Route & Map Markers:** Custom pins using `#B4451F` for active stops and `#1F5F5B` for secondary points of interest, paired with `#D9A441` gold badges for featured cultural landmarks.