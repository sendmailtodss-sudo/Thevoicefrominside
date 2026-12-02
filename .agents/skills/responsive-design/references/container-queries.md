# Container queries

Use a container query where a component needs to adapt to the width of a sidebar, gallery grid, or main column. Make the stacked layout the base and query the container around the component's descendants.

```css
.art-card {
  container-name: art-card;
  container-type: inline-size;
}

.art-card__body {
  display: grid;
  gap: 1rem;
}

@container art-card (min-width: 30rem) {
  .art-card__body {
    grid-template-columns: minmax(0, 1fr) minmax(10rem, 1fr);
  }
}
```

Test the component inside each host region. Use a media query when the change is tied to the page or viewport rather than the space available to the component.
