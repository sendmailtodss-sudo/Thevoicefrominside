# Content breakpoints

Start with a readable single column and add columns as the content allows. Pick a breakpoint by resizing the actual page and noting when labels collide, lines become too long, or columns get too narrow. Check the longer available translation at that boundary.

```css
.entry-layout {
  display: grid;
  gap: 1rem;
}

@media (min-width: 55rem) {
  .entry-layout {
    grid-template-columns: minmax(0, 1fr) minmax(14rem, 20rem);
  }
}
```

Use hover and pointer queries only for enhancements. Retain the same controls for keyboard and touch. Keep motion within the user's reduced-motion preference.
