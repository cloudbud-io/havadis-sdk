---
paths:
  - "**/*.controller.ts"
  - "**/*.dto.ts"
  - "**/dto/**"
  - "**/routes/**"
  - "**/route.ts"
  - "**/api/**/*.ts"
  - "**/openapi*.{json,yaml,yml}"
---

# API design

- Before adding an endpoint, list the existing ones for the same resource. Extend one with a filter, field, or action when it serves the same purpose; don't add a second endpoint shaped for one screen.
- Model resources, not screens: plural nouns, HTTP methods for the action, and the same path, naming, and casing style as the rest of the API.
- One shape for each concern across the whole API: pagination, sorting, filtering, errors, dates, money, and IDs. Use the project's shared types, DTO base classes, pipes, and interceptors, and never define a local version.
- Derive related DTOs from one base (`PartialType`, `PickType`, `z.infer`, `.partial()`) instead of repeating fields.
- Controllers validate, authorize, call one service method, and map the response. Business rules live in services, queries in repositories.
- When several providers or channels do the same job, define one interface and one implementation per provider, chosen through a registry. Shared steps (retry, logging, status updates) live outside the providers.
- The API schema is the contract between teams. Define request, response, and error types first, and generate client types from the schema when the project can emit one instead of writing them by hand.
- Keep changes backward compatible: add optional fields, don't rename, remove, or change the meaning of existing ones. When a break is unavoidable, list the consumers and the migration order.
