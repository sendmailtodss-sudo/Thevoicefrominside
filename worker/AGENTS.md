# Worker guidance

- The contributor preview serves `public/` and returns `503` with the `development-disabled` error for `/api/*`. Exercise Worker behavior through isolated tests with synthetic fixtures and fake bindings.
- Keep credentials, production bindings and real data out of this checkout. Review schema changes in `drizzle/` and leave deployment and migration application to the separately approved release workflow.
- When a change touches an API route or shared browser module, check the relevant Worker tests and the local preview's disabled API response. Use `node --test tests/dev-server.test.mjs` for the preview check and run the repository checks before handoff.
