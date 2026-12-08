---
name: coss
description: Composition rules and Base UI patterns for this repo's `src/components/ui/*` coss primitives (dialogs, selects, forms, menus, tabs, inputs, toasts).
compatibility: Requires Tailwind CSS v4 and @base-ui/react.
license: MIT
---

# coss ui (local `src/components/ui/*`)

All 54 primitives live in `src/components/ui/<name>.tsx` with matching per-component guides in `./references/primitives/<name>.md`.

## Usage rules

- Read the matching `./references/primitives/<name>.md` and `src/components/ui/<name>.tsx` before composing overlays or form controls.
- Use Base UI `render={<Button ... />}` composition (never Radix `asChild`).
- Use coss export names (`DialogPopup`, `DialogPanel`, `DialogFooter`, `DialogClose`, `AlertDialogPopup`) rather than legacy Radix names.
- Prefer styled exports from `@/components/ui/*`; reach for `*Primitive` only when custom structure is required.

## Rule references

- `./references/rules/composition.md` — trigger/popup hierarchies, grouped controls
- `./references/rules/forms.md` — `Field`, `FieldLabel`, validation, form-in-dialog patterns
- `./references/rules/styling.md` — Tailwind v4 tokens, icon sizing, `data-slot` selectors
- `./references/portal-props.md` — `portalProps` (`keepMounted`, `container`)
- `./references/segmented-control.md` — choosing Radio Group vs Toggle Group vs Tabs

## High-risk primitives

- `./references/primitives/dialog.md` — modal overlays, `DialogPanel`/`DialogFooter`, form-in-dialog
- `./references/primitives/menu.md` — dropdown actions, checkbox/radio items, submenus
- `./references/primitives/context-menu.md` — pointer-anchored menus
- `./references/primitives/select.md` — items-first pattern, multiple, object values
- `./references/primitives/form.md` — `Field` composition and submission
- `./references/primitives/input-group.md` — addon DOM order invariant
- `./references/primitives/toast.md` — `toastManager` (not Sonner)
