---
paths:
  - "**/*.tsx"
  - "**/*.jsx"
  - "**/*.vue"
  - "**/*.svelte"
  - "**/*.astro"
  - "**/*.dart"
---

# Components

- One component per purpose across the product. Before creating one, list the shared UI folder and search for components that do the same job under another name (badge, pill, chip, tag; dialog, modal, sheet; card, tile, panel). Extend the existing one with a variant instead of adding a sibling.
- Build in layers: design system primitives (`ui/`), shared composites (page header, data table, empty state, confirm dialog, form field), then feature components that combine them. Feature code doesn't restyle a raw `<button>`, `<input>`, or `<table>` when a primitive exists.
- A second use in another feature moves the component to the shared folder in the same change. Shared components know nothing about a feature: no feature types, API calls, or feature copy inside them.
- When several screens or dialogs follow the same flow (publish to X, delete Y, connect Z), write one component for the flow and pass in what differs as config, fields, or slots. Don't copy the last one and edit it.
- Prefer composition (`children`, slots) to a growing list of props. Variants are one typed prop (`variant="danger"`), not several booleans.
- Keep data fetching, state, and formatting out of the markup: queries and mutations in hooks or controllers, formatting in shared helpers for dates, money, and numbers, and components that receive data and render it.
- A page or screen file only composes: it reads route params, calls hooks, and lays out components.
