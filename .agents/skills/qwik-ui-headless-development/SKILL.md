---
name: qwik-ui-headless-development
description: Use when editing or reviewing Qwik UI's headless components in packages/kit-headless/src: their roots, contexts, handlers and tasks, popovers and floating panels, focus and ARIA, or a Qwik v1 bug they work around.
---

# Qwik UI Headless Development

## Where Things Live

- One folder per component in `packages/kit-headless/src/components/<component>/`, exported from
  its `index.ts` as `<Component>.Root`, `<Component>.Trigger`, and so on.
- Shared code: `src/utils/` (focus trap, page scroll lock, `aria-hide-outside`, bound signals) and
  `src/hooks/`.
- Select, Combobox, Dropdown and Tooltip panels are built on the Popover (`src/components/popover/`),
  which uses the Popover API and floating-ui.

## Qwik v1 Traps

- Handlers in a list (`onClick$={[a$, b$]}`) run in order, and Qwik waits for each before it starts
  the next. Put a handler whose timing matters, such as focus or a selection, before the app's:
  `onClick$={[own$, props.onClick$]}`.
- An async `$` handler runs after the event's dispatch, so after the browser's default action. A
  check that must happen during the event, or state that a `sync$` reads, belongs in a `sync$`. A
  `sync$` can't capture variables: use the element it gets as its second argument.
- A task that awaits an app callback (`await props.onChange$?.(…)`) holds up every render on the
  page until the callback ends. Call app callbacks without awaiting them.
- After a server render, a component that reads another component's `useComputed$` can lose its
  subscription on resume. Keep shared state in a plain `useSignal` that a task keeps in step, with a
  `// Workaround:` comment.
- An attribute spread from a props object stays when its value turns `undefined`. Set it on the
  element from the prop (`data-x={props.x}`) instead.
- `useBoundSignal(givenSignal, initial)` makes the app's `bind:` signal the component's own state:
  whatever the app writes there reaches the component as is.
- Inline `Root` components walk their children to build item lists (`_itemsMap`, `tabInfoList`) and
  pass them to a `component$`, so those props must serialize. In a `Tabs.Panel`, a plain function
  component or nested Tabs make the server render throw "Only primitive and object literals can be
  serialized".

## Popovers

- Panels use the Popover API: `popover="auto"` closes on outside clicks and Escape, while a
  `manual` panel handles both itself. Read the open state from `:popover-open`, or from the panel's
  `data-open`, which a `sync$` sets on `beforetoggle`.
- A trigger's rendered attributes (`data-open`, `aria-expanded`) update a render later than the
  panel. A `sync$` that must know whether the list is open reads the panel.
- Skip the popover polyfill: no work, checks or CI for browsers without the Popover API.

## Verification

Load the `qwik-ui-component-testing` skill. Write the failing test first, see it fail on the current
code for the expected reason, then make the fix.
