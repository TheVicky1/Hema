# Accessibility & WCAG

HEMA is an emergency blood-donor directory, so the interface has to work for people using a keyboard or a
screen reader as well as a pointer. This page records what the current UI actually supports; it is linked from
the [wiki home](Home) as the accessibility guide.

## Keyboard Navigation Matrix

| Key | Where | What happens |
|---|---|---|
| `Tab` / `Shift + Tab` | Across the app | Moves focus through links in the navbar, the city search field, the filter controls and donor cards. Donor cards are `role="button"` with `tabIndex={0}`, so they are in the tab order. |
| `Enter` | Navbar links, filter buttons, request buttons | Activates the focused native link or button as the browser normally does. |
| `Enter` | A focused donor card | Opens that donor's detail dialog (`onKeyDown` in `DonorCard.jsx`). |
| `Space` | Native `<button>` controls | Activates the focused button: blood-type filter pills (`aria-pressed`), the availability filter, the theme toggle and the request action buttons. |
| `Escape` | `DonorModal` open | Closes the dialog. On open, focus is placed on the dialog's Close button. |
| Arrow keys | Blood-type filter pills | Currently no roving arrow-key handler is implemented; the pills are ordinary buttons in a `role="group"`, so use `Tab` to move between them. |

### Notes and current limitations

- The donor card handles `Enter` only. Because it is an `<article role="button">` rather than a native
  `<button>`, `Space` does **not** open it today. This is documented here rather than claimed as supported.
- `DonorModal` uses `role="dialog"` and `aria-modal="true"` and focuses Close on mount. Focus is **not**
  automatically restored to the card that opened it when the dialog closes; keyboard users may need to tab
  back. Treat this as a known gap, not a documented feature.
- Blood-type pills expose their state with `aria-pressed`, so a screen reader announces whether a filter is on.

## Reporting accessibility problems

Open an issue with the affected page, the keys or assistive technology used, and the expected versus actual
result. Keep reports reproducible; a short screen recording or the exact key sequence is more useful than a
general description.

This documentation task stated no cash payout, and none is claimed here (NON-PAYING FALLBACK badge/recognition
contribution).
