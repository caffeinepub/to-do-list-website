# Specification

## Summary
**Goal:** Build a responsive, authenticated to-do list web app with per-user persistence, filtering utilities, and a consistent non-blue/purple visual theme.

**Planned changes:**
- Create a responsive to-do UI to add items (button + Enter), view the list, toggle complete/incomplete, edit text, and delete items with immediate updates (no full refresh).
- Add list utilities: filter (All / Active / Completed), show counts (total and active), and a Clear completed action with confirmation or undo behavior.
- Implement a single Motoko main actor backend with methods to create, list, update (text and completion), delete, and clear completed; persist data across reloads and upgrades; validate inputs and return clear errors.
- Integrate Internet Identity authentication and store to-dos per signed-in principal; prompt signed-out users to sign in before creating/modifying items.
- Connect frontend to backend using React Query for queries/mutations, including safe optimistic updates plus loading and actionable error states in English.
- Apply a coherent, consistent visual theme (colors/typography/spacing/component styling) with accessible contrast and clear hover/focus states, avoiding a blue/purple theme.

**User-visible outcome:** Users can sign in with Internet Identity to manage their own persistent to-do list (add/edit/toggle/delete), filter by status, see updated counts, and clear completed items from a responsive, consistently styled interface with proper loading and error feedback.
