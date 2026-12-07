# LedgerLock — design.md

This file is the single source of truth for how LedgerLock looks. Any AI agent or developer building a page or component **must follow it**. If a rule here conflicts with a habit or a default, this file wins.

---

## 1. Design Intent

**Quiet, dark, and trustworthy.** LedgerLock handles money and evidence, so the interface should feel calm, precise, and serious. No decoration for its own sake.

- Dark neutral surfaces, near-monochrome. The look is taken from the reference screenshot (charcoal background, thin gray dividers, soft white text).
- Hierarchy comes from **surface steps, spacing, and type weight**, not from color or shadows.
- Color is reserved for **meaning only**: risk levels, alerts, and tamper status.
- One theme only: **dark**. No light mode, no theme toggle.

---

## 2. Color Tokens

Never hardcode hex values in components. Use these tokens.

### Neutrals (sampled from the reference)

| Token              | Hex       | Use                                                        |
| ------------------ | --------- | ---------------------------------------------------------- |
| `--bg`             | `#191919` | Page background                                            |
| `--bg-header`      | `#181818` | Top bar                                                    |
| `--surface-sunken` | `#1c1c1c` | Code blocks, table body, inset areas                       |
| `--surface`        | `#242424` | Cards, panels, message-style blocks                        |
| `--surface-raised` | `#2a2a2a` | Hover rows, dropdowns, popovers                            |
| `--surface-input`  | `#303030` | Inputs, search boxes, selects                              |
| `--surface-button` | `#3a3a3a` | Secondary and icon buttons                                 |
| `--border`         | `#303030` | Dividers and 1px borders                                   |
| `--border-strong`  | `#3b3b3b` | Focused or emphasized borders                              |
| `--text`           | `#e9e9e9` | Primary text                                               |
| `--text-muted`     | `#9a9a9a` | Secondary text, labels, timestamps                         |
| `--text-faint`     | `#6b6b6b` | Placeholders, disabled (not for important text)            |
| `--primary`        | `#e9e9e9` | Primary button background (inverted: light button on dark) |
| `--primary-text`   | `#191919` | Text on primary button                                     |

### Semantic (the only non-neutral colors)

| Token           | Hex       | Use                                    |
| --------------- | --------- | -------------------------------------- |
| `--risk-low`    | `#9a9a9a` | Low risk badge (neutral on purpose)    |
| `--risk-medium` | `#d9a441` | Medium risk, warnings                  |
| `--risk-high`   | `#e07a70` | High risk, errors, destructive actions |
| `--success`     | `#6fbf8f` | Chain intact, success messages         |

For tinted backgrounds (badges, alerts, diff highlights), use the semantic color at **12–15% opacity** with a 1px border at 30%.

### Contrast rules

- `--text` and `--text-muted` on `--bg` or `--surface` pass accessibility contrast. Use them for all readable text.
- `--text-faint` is for placeholders and disabled states only.
- Never convey meaning by color alone: pair every risk color with a label or icon.

### CSS setup (`src/app/globals.css`, Tailwind v4)

```css
:root {
  --bg: #191919;
  --bg-header: #181818;
  --surface-sunken: #1c1c1c;
  --surface: #242424;
  --surface-raised: #2a2a2a;
  --surface-input: #303030;
  --surface-button: #3a3a3a;
  --border: #303030;
  --border-strong: #3b3b3b;
  --text: #e9e9e9;
  --text-muted: #9a9a9a;
  --text-faint: #6b6b6b;
  --primary: #e9e9e9;
  --primary-text: #191919;
  --risk-low: #9a9a9a;
  --risk-medium: #d9a441;
  --risk-high: #e07a70;
  --success: #6fbf8f;
  color-scheme: dark;
}

@theme inline {
  --color-bg: var(--bg);
  --color-header: var(--bg-header);
  --color-sunken: var(--surface-sunken);
  --color-surface: var(--surface);
  --color-raised: var(--surface-raised);
  --color-input: var(--surface-input);
  --color-button: var(--surface-button);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-text: var(--text);
  --color-muted: var(--text-muted);
  --color-faint: var(--text-faint);
  --color-primary: var(--primary);
  --color-primary-text: var(--primary-text);
  --color-risk-low: var(--risk-low);
  --color-risk-medium: var(--risk-medium);
  --color-risk-high: var(--risk-high);
  --color-success: var(--success);
}

body {
  background: var(--bg);
  color: var(--text);
}
```

If using **shadcn/ui**, map its variables to these tokens: `--background → --bg`, `--foreground → --text`, `--card → --surface`, `--popover → --surface-raised`, `--border → --border`, `--input → --surface-input`, `--primary → --primary`, `--primary-foreground → --primary-text`, `--secondary → --surface-button`, `--muted-foreground → --text-muted`, `--destructive → --risk-high`, `--ring → --border-strong`. Set `class="dark"` on `<html>`.

---

## 3. Typography

| Role                       | Font                                 | Notes                                         |
| -------------------------- | ------------------------------------ | --------------------------------------------- |
| UI and body                | **Inter** (via `next/font`)          | Falls back to system sans                     |
| Numbers, IDs, hashes, code | **JetBrains Mono** or **Geist Mono** | Mono makes amounts and hashes easy to compare |

| Style         | Size / weight              | Use                                              |
| ------------- | -------------------------- | ------------------------------------------------ |
| Page title    | 24px / 600                 | One per page                                     |
| Section title | 18px / 600                 | Card and section headers                         |
| Body          | 14px / 400                 | Default text                                     |
| Label         | 12px / 500, `--text-muted` | Form labels, table headers (not uppercase-heavy) |
| Caption       | 12px / 400, `--text-muted` | Timestamps, helper text                          |
| Mono          | 13px / 400                 | Hashes, IDs, JSON snapshots                      |

Rules:

- Line height 1.5 for body, 1.25 for titles.
- Amounts use `font-variant-numeric: tabular-nums` so columns line up. Right-align amount columns.
- Format money as `₱5,000.00` (convert from centavos via `money.ts`).
- Format dates like `Dec 4, 2026, 9:42 PM` in the Asia/Manila timezone.
- Sentence case everywhere. No ALL CAPS except tiny badges.

---

## 4. Spacing, Radius, Borders

- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48. Stick to multiples of 4.
- **Radius:** 6px for inputs, badges, small buttons · 10px for cards and panels · 999px for pills and avatars.
- **Borders:** 1px solid `--border`. Panels are separated by thin dividers, like the split view in the reference.
- **Shadows:** none. Use surface steps instead (`--bg` → `--surface` → `--surface-raised`). The only exception is a soft shadow on floating menus and modals so they separate from the page.
- **Page padding:** 24px on desktop, 16px on mobile. Content max width 1200px.

---

## 5. App Shell and Layout

```
┌──────────────────────────────────────────────────────────┐
│ Top bar (--bg-header, 56px): logo · page title · user    │
├───────────┬──────────────────────────────────────────────┤
│ Sidebar   │  Content area (--bg)                          │
│ 220px     │  ┌─────────────────────────────────────────┐ │
│ --bg      │  │ Cards (--surface, 1px border, 10px)     │ │
│ 1px right │  └─────────────────────────────────────────┘ │
│ border    │                                              │
└───────────┴──────────────────────────────────────────────┘
```

- Top bar and sidebar are separated from content by 1px `--border` lines.
- Sidebar items: 36px high, 8px radius, icon + label. Active item uses `--surface-button` background and `--text`; inactive uses `--text-muted`.
- Admin-only items (Dashboard, Audit, Flags, Reports, Users) do not render for employees.
- On mobile (< 768px) the sidebar becomes a slide-over menu opened from the top bar.
- Use CSS grid or flex with `max-width`. Never let the page scroll sideways; wide tables scroll inside their own container.

---

## 6. Components

### Buttons

| Type        | Style                                                                         |
| ----------- | ----------------------------------------------------------------------------- |
| Primary     | `--primary` background, `--primary-text` text, 6px radius, 36px high          |
| Secondary   | `--surface-button` background, `--text` text                                  |
| Ghost       | Transparent, `--text-muted`, hover `--surface-raised`                         |
| Destructive | Transparent with `--risk-high` text and 1px border at 30%; hover fills at 12% |

- Icon buttons are 32×32 with `--surface-button`, matching the toolbar buttons in the reference.
- Focus: 2px outline using `--border-strong` plus 2px offset. Never remove focus rings.
- Disabled: 50% opacity, `cursor: not-allowed`.

### Inputs

- Background `--surface-input`, 1px `--border`, 6px radius, 36px high, 12px horizontal padding.
- Focus: border `--border-strong` and a 2px ring. Placeholder `--text-faint`.
- Label above the field (12px, `--text-muted`). Error text below in `--risk-high` with an icon.
- Amount input shows a `₱` prefix and uses mono tabular numbers.

### Cards

- `--surface` background, 1px `--border`, 10px radius, 16–24px padding.
- Stat cards (dashboard): label (muted, 12px), value (24px, 600, mono), optional small caption.

### Tables

- Header row: `--surface` background, 12px muted labels. Body on `--surface-sunken`.
- Row height 44px, 1px bottom borders, hover `--surface-raised`.
- Amount columns right-aligned and mono. Status columns use badges.
- Always provide an empty state and a loading skeleton.

### Badges

- Pill, 12px text, 4px × 8px padding, semantic color at 12% background and 30% border.
- Risk badges: `Low`, `Medium`, `High`. Status badges: `Open`, `Reviewed`, `Dismissed`.
- Action badges in the audit trail: `Created`, `Edited`, `Deleted` (neutral, with `Deleted` in `--risk-high`).

### Diff view (original vs. modified)

This is the signature component. Show two columns, **Original** and **Modified**.

- Original value: `--risk-high` at 12% background, strikethrough on the changed part.
- Modified value: `--success` at 12% background.
- Unchanged fields stay neutral.
- Under the diff, show who changed it and when (muted caption).
- Amounts and JSON use the mono font.

### Audit timeline

- Vertical list on `--surface-sunken`. Each entry: sequence number (mono, muted), action badge, one plain-language sentence, then user and timestamp as a caption.
- Expandable row reveals the diff view and the hash (truncated, mono, with a copy button).
- Entries are read-only. There are **no** edit or delete controls anywhere on this page.

### Flag card

- `--surface` card with a 3px left border in the risk color.
- Contents: risk badge, plain-language sentence ("Employee B changed _Office Supplies_ from ₱5,000 to ₱8,000 on Dec 4, 9:42 PM"), a bulleted list of reasons, then actions: **Mark reviewed**, **Dismiss**, **Add note**.
- Wording says "needs review," never "fraud."

### Chain status

- Small banner on the Audit page. Intact: `--success` tint with a check icon and "Chain intact · N entries verified." Broken: `--risk-high` tint with an alert icon and "Tampering detected at entry #N."
- A **Verify chain** secondary button triggers the check and shows a loading state.

### Alerts, toasts, modals

- Inline alerts: semantic tint, icon, one line of text.
- Toasts: bottom-right, `--surface-raised`, auto-dismiss after 4 seconds.
- Modals: `--surface`, 10px radius, dimmed backdrop (`rgba(0,0,0,0.6)`), focus trapped, close on Escape. Destructive confirmations name the item being deleted.

### Empty and loading states

- Empty: centered icon (muted), one short sentence, one primary action if relevant.
- Loading: skeleton blocks in `--surface-raised`, no spinners on full pages.

---

## 7. Iconography

- Use **lucide-react**, 16px in UI and 20px in navigation, 1.5px stroke, `currentColor`.
- Icons are muted by default and inherit text color on hover or active.
- Suggested: `LayoutDashboard`, `ReceiptText`, `ScrollText` (audit), `Flag`, `FileBarChart`, `Users`, `ShieldCheck` (chain intact), `ShieldAlert` (tampering), `LogOut`.

---

## 8. Page Notes

**Login**

- Centered card (max width 380px) on `--bg`. Logo, "Sign in to LedgerLock," email, password, primary button. No marketing content.

**Dashboard (admin)**

- Row of four stat cards: Total income, Total expenses, Open flags, Changes this week.
- Below: "Recent activity" feed and "Flags by risk" (simple bar chart in the three risk colors on `--surface`).

**Transactions**

- Toolbar: search, type filter, date filter, **Add transaction** (primary).
- Table with Date, Description, Category, Amount, Recorded by, Status. Row click opens the detail page.
- Add and edit use a side drawer or modal, not a new page.

**Transaction detail**

- Summary card on top, then the audit timeline for that transaction beneath it.

**Audit trail (admin)**

- Chain status banner, filter bar (user, action, date range), timeline list. Pagination at the bottom.

**Flags (admin)**

- Tabs: Open · Reviewed · Dismissed. Flag cards sorted by risk, then newest.

**Reports (admin)**

- Date range picker, summary cards, table, **Export CSV** and **Print** buttons. Print stylesheet switches to white background and black text.

---

## 9. Motion

- Keep it subtle: 150ms ease-out for hover, focus, and color changes. 200ms for modal and drawer entry (fade plus 8px slide).
- No bouncing, parallax, or looping animation.
- Respect `prefers-reduced-motion`: disable transitions other than opacity.

---

## 10. Accessibility

- Every interactive element is reachable and operable by keyboard, with a visible focus ring.
- Minimum touch target 36px (44px on mobile).
- Form inputs have real `<label>`s. Errors are announced with `aria-live="polite"`.
- Icons used alone have `aria-label`.
- Color is never the only signal for risk or status.

---

## 11. Rules for the AI Agent

**Do**

- Use the tokens in section 2 through Tailwind classes (`bg-surface`, `text-muted`, `border-border`).
- Reuse the components in section 6 instead of inventing new ones.
- Keep layouts simple: one column of cards, generous spacing, thin borders.
- Use the mono font for every amount, ID, and hash.
- Write short, plain-language copy ("Amount changed from ₱5,000 to ₱8,000").

**Don't**

- Don't hardcode hex colors, and don't add new colors.
- Don't add gradients, glows, glassmorphism, or heavy shadows.
- Don't add a light theme or a theme toggle.
- Don't use red or green for plain income and expense numbers. Use `+` and `−` signs and neutral text.
- Don't use the word "fraud" in the UI.
- Don't put edit or delete controls on audit log entries.
- Don't add new fonts, icon sets, or UI libraries without asking.

---

## 12. Definition of Done (for any new page)

- [ ] Uses only tokens from this file
- [ ] Works at 375px, 768px, and 1280px widths
- [ ] Has loading, empty, and error states
- [ ] Keyboard navigable with visible focus
- [ ] Amounts are mono, tabular, and right-aligned in tables
- [ ] Admin-only content hidden from employees (and enforced on the server)
