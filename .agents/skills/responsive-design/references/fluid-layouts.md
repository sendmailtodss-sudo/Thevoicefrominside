# Fluid layout and type

Choose a minimum and maximum readable value. Use viewport-relative growth with a `rem` base so the type still responds to user font settings. Keep line lengths within a readable measure and use the existing page tokens when possible.

```css
.reading-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: clamp(1rem, 0.75rem + 1vw, 2rem);
}

.reading-title {
  font-size: clamp(1.5rem, 1rem + 2vw, 3rem);
  max-inline-size: 35ch;
}

.reading-copy {
  max-inline-size: 66ch;
}
```

Use `min-block-size` when a panel needs a viewport-sized starting point while allowing content to grow. For full-screen views, test dynamic browser controls and safe areas on mobile. Check long words, media, and nested grid children for overflow.
