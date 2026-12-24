---
paths:
  - "**/*.tsx"
  - "**/*.jsx"
  - "**/*.vue"
  - "**/*.svelte"
  - "**/*.astro"
  - "**/*.html"
  - "**/*.css"
  - "**/*.scss"
  - "**/*.dart"
  - "**/*.arb"
  - "**/messages/**/*.json"
  - "**/locales/**/*.json"
  - "**/i18n/**/*.json"
---

# UI / UX

Follow established UI/UX practice by default, without being asked.

- Mobile-first and fully responsive: start at ~360px wide and scale up; no horizontal scroll; touch targets at least 44px.
- Modern and clean: clear visual hierarchy, generous whitespace, a consistent spacing scale, few font sizes and weights, and restrained color. Remove borders, shadows, icons, and decoration that don't help the user. The specifics are in "No AI-generated look" below.
- No unnecessary text. Every label, hint, and sentence must help the user understand or act. Cut helper text that repeats the label, instructions for obvious actions, redundant headings, and filler. Keep what drives decisions: the value proposition, clear calls to action, errors, and empty-state guidance.
- Every data-driven view has loading, empty, error, and success states. Disable submit while a request is in flight and prevent double submits.
- Forms: mark required fields with `*` and leave optional ones unlabeled; show validation next to the field; align side-by-side inputs on the same line; keep the user's input after an error.
- Use the project's design system components and tokens (colors, spacing, typography); no hard-coded colors or sizes.
- Accessibility: semantic elements, labels for inputs, alt text, visible focus, keyboard navigation, WCAG AA contrast.
- Ask for permissions (notifications, tracking/ATT, location, camera) in context, when the user reaches the feature that needs it, after a short explanation, never on first launch.
- Mobile: keep focused inputs and sheets above the keyboard, respect safe areas, and use platform-native patterns so it feels native.
- Confirm destructive actions and state the consequence ("scheduled posts will move back to drafts").
- Copy is short, clear, and framed around user benefit. All user-facing strings go through the project's i18n system when it has one.
- Keep locale files key-parallel: add every new key to all of them (e.g. `tr.json` and `en.json`) and check that each key you reference with `t('…')` exists, since missing keys only show up at runtime.

## No AI-generated look
Before designing, open two existing screens of the product that are closest to the task and match their layout, density, and components. Don't add any of these unless the user asks or the project's design system already uses them for that purpose:
- Sparkle, magic wand, or robot icons as decoration. One icon may mark an action that really runs AI, if the product already marks such actions that way.
- Emoji in the interface or in copy.
- Gradient text, purple or indigo gradients, glows, blurred color blobs, glass effects.
- A small uppercase, letter-spaced label above a heading, or a pill badge above a hero title.
- An icon in a tinted circle or square next to every heading, card, or list item.
- Rows of identical cards with icon, title, and one sentence. Use a list, a table, or plain text when the content is not a set of separate objects.
- Cards inside cards, or a border, a shadow, and a background tint on the same element.
- More than one primary button in a view.
- Hover scaling, staggered entrances, or motion that doesn't explain a state change.
- Invented numbers, testimonials, customer logos, or claims. Use real data or leave the section out.

Before finishing, take screenshots of the changed screens at 360px and 1440px wide, in dark mode too if the product has it, and look at them: alignment, spacing, text wrapping, overflow, and the list above. Fix what you see. If you couldn't open a screen, say so.
