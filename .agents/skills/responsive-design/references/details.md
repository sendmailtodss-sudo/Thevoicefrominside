# Responsive patterns

- Use [content breakpoints](breakpoint-strategies.md) for page reflow and input differences.
- Use [container queries](container-queries.md) when the same component appears in differently sized regions.
- Use [fluid layouts](fluid-layouts.md) for sizing, spacing and typography between breakpoints.

Preserve the DOM reading order while grid placement changes. Let translated labels wrap and confirm that the focus indicator remains visible in menus and overflow regions.

Use `srcset` and `sizes` to select an appropriate image resolution, or `picture` when a narrow crop needs different framing. Include width and height to reserve space. Lazy-load off-screen images and keep the first prominent image available without a lazy-load wait.

Give wide tables a clearly visible scrollable region. Keep table headers and their relationships intact. Check that keyboard users can reach and scroll the region when it overflows.

Review at a narrow viewport, around both sides of each changed breakpoint, and at a wide viewport. Include zoom, long translated labels, keyboard navigation, and the reduced-motion setting. If the browser is unavailable, report the unverified checks.
