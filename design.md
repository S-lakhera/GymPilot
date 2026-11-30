# GymForge — Phase 8 Complete UI & UX Redesign Specification (`design.md`)

**Target Phase:** Phase 8 — Complete Visual & Motion Overhaul  
**Frontend Stack:** React 18, Vite, JavaScript (ESM), Tailwind CSS, GSAP + ScrollTrigger, Lucide React, Recharts  
**Design Philosophy:** Dark Athletic Performance ("Noir Iron & Cherry Crimson")  

---

## 1. Non-Negotiable Engineering Guardrails (CRITICAL)

Before touching any component, the implementing agent **MUST** adhere to these architectural boundaries established in `context.md`:

1. **Zero Backend or API Contract Changes:** Do **NOT** modify any Express routes, controllers, services, repositories, MySQL schemas, or Axios endpoints (`/api/**`). All existing data shapes, JSend response unwrapping, and single-flight JWT refresh interceptors in `client/src/api/` must remain 100% intact.
2. **Preserve Route Map & RBAC Guards:** Keep the flat URL hierarchy (`/`, `/login`, `/register`, `/app`, `/dashboard`, `/profile`, `/members`, `/passes`, `/workouts`, `/attendance`, `/coaching`, `/plans`, `/payments`, `/discounts`) and all route protection (`ProtectedRoute`, `RoleRoute`, `GuestRoute`, `PwaGateway`, `DashboardDispatcher`, `ProfileDispatcher`, `PlansDispatcher`, `CoachingDispatcher`).
3. **Preserve PWA & Offline Safeguards:** Keep `vite-plugin-pwa`, `OfflineBanner`, `PwaUpdatePrompt`, `PwaInstallButton`, `IosInstallModal`, `ErrorBoundary` wrappers, and `useNetworkStatus()` mutation locks intact. Update `manifest.webmanifest` theme/background colors to `#0B0B0C`.
4. **Maintain Test Suite Integrity:** All 65+ existing Vitest unit/integration tests must continue to pass. Update DOM/class assertions only where UI structure intentionally changes, without breaking user flows or accessibility roles (`role="dialog"`, `aria-label`, keyboard navigation).
5. **GSAP Memory Safety:** Every GSAP animation or `ScrollTrigger` instance inside React components **MUST** be wrapped inside `gsap.context(() => { ... }, containerRef)` inside `useLayoutEffect` (or `useEffect`) with `return () => ctx.revert()` on unmount to prevent memory leaks and React StrictMode double-firing bugs.

---

## 2. Visual Identity & Design Tokens

### 2.1 Color System ("Noir Iron & Cherry Crimson")

Replace the old `#0F172A` / `#F8FAFC` / `#34D399` split light-dark theme with a **100% unified dark athletic surface ladder** across both public marketing pages and logged-in role workspaces.

| Token Name | Hex Value | Tailwind Class / Usage | Role & Contrast Rule |
| :--- | :--- | :--- | :--- |
| **Canvas Black** | `#0B0B0C` | `bg-[#0B0B0C]` / `bg-noir-950` | Primary page background, sidebar background, hero vignette base. |
| **Elevated Surface** | `#141416` | `bg-[#141416]` / `bg-noir-900` | Primary cards, KPI tiles, tables, modal containers, drawer backgrounds. |
| **Interactive Surface** | `#1E1E22` | `bg-[#1E1E22]` / `bg-noir-800` | Form inputs, table row hover states, secondary buttons, tab pills. |
| **Hairline Border** | `#27272A` | `border-[#27272A]` / `border-noir-700` | `1px` crisp structural borders separating surface elevations. |
| **Cherry Red (Primary)** | `#C8102E` | `bg-[#C8102E]` / `text-[#C8102E]` | Primary CTAs (`Join Now`, `Sign In`, `Renew Pass`), active sidebar rail bar, focal accents. |
| **Cherry Hover** | `#E01536` | `hover:bg-[#E01536]` | Hover state for primary buttons and interactive red highlights. |
| **Cherry Glow** | `rgba(200, 16, 46, 0.25)` | `shadow-[0_0_24px_rgba(200,16,46,0.25)]` | Subtle ambient glow on featured pricing cards and primary action buttons. |
| **Primary Text** | `#F4F4F5` | `text-[#F4F4F5]` | Headlines, KPI figures, table primary values, active nav items. |
| **Smoke Grey (Muted)** | `#8A8D93` | `text-[#8A8D93]` | Secondary labels, subtitles, table headers, timestamps, inactive nav links. |

### 2.2 Semantic Status Tokens (Strictly Separated from Brand Red)

Because `#C8102E` is the primary brand action color, data status badges **MUST** use distinct semantic hues so users never confuse a primary CTA with an error state:

* **Active / Completed / Present:** `bg-emerald-500/10 text-emerald-400 border border-emerald-500/25`
* **Queued / Scheduled / Pending:** `bg-amber-500/10 text-amber-400 border border-amber-500/25`
* **Expiring Soon (`<= 7d`):** `bg-orange-500/10 text-orange-400 border border-orange-500/25`
* **Expired / Failed / Terminated:** `bg-rose-950/60 text-rose-300 border border-rose-500/30`

### 2.3 Typography & Scale (`client/index.html` & `tailwind.config.js`)

Load Google Fonts in `client/index.html`: **`Barlow Condensed`** (weights `600`, `700`, `800`) and **`Inter`** (weights `400`, `500`, `600`, `700`).

* **Display & Section Headings (`font-display`):** `Barlow Condensed`, uppercase, applied to all `h1`–`h6` and `.font-display` elements. Large display headings achieve presence through increased font size and compact tracking (`letter-spacing: 0em;` / `tracking-normal`), never wide letter-spacing; wide tracking (`tracking-wider` / `0.08em`) is reserved strictly for small uppercase eyebrows and status badges:
  * Base `h1, h2, h3, h4, h5, h6`: `font-family: 'Barlow Condensed', 'Inter', sans-serif; letter-spacing: 0em;`.
  * Landing Hero Headline: `font-display text-6xl sm:text-7xl lg:text-[5.5rem] font-extrabold uppercase leading-[0.94] tracking-normal`
  * Workouts Hero Headline: `font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold uppercase leading-[0.95] tracking-normal`
  * Section Title (`<h2>`): `font-display text-3xl sm:text-4xl` / `sm:text-5xl font-bold uppercase tracking-normal`
  * KPI Numbers & Pricing Figures: `font-display text-3xl sm:text-4xl font-bold tracking-normal tabular-nums`
* **UI Body, Card Titles, Tables & Forms (`font-sans`):** `Inter`, crisp legibility at `tracking-normal` (`letter-spacing: 0em`), using `font-sans font-semibold tracking-normal` (`Inter`) on card and empty-state headings so smaller titles stay clean and legible, uppercase eyebrow/badge labels using `tracking-wider` (`0.08em`) or `tracking-widest` (`0.12em`), and `tabular-nums` on all currency (`₹`), dates, durations, and attendance counts.

### 2.4 Geometry & Card Styling

* **Sharp Athletic Corners:** Replace soft SaaS `rounded-3xl` cards with crisp, low-radius architectural geometry:
  * Cards & Modals: `rounded-xl` (`12px`) with `1px solid #27272A`.
  * Buttons & Inputs: `rounded-lg` (`8px`).
  * Badges & Filter Chips: `rounded-md` (`6px`).
* **No Heavy Drop Shadows:** Elevation is communicated via surface step (`#0B0B0C` $\rightarrow$ `#141416` $\rightarrow$ `#1E1E22`) and `1px` borders, not blurry grey shadows.

### 2.5 Layout Container & Padding Standard

* **Primary Container (`max-w-[1440px]`):** All floating Dynamic Island navbars (`w-[92%] max-w-[1440px]`), public page sections & footer (`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8`), member portal pages (`MemberLayout` `<main>` with `w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8`), and admin/trainer workspace views (`w-full max-w-[1440px] mx-auto` inside layout `<main>` `p-4 sm:p-6 lg:p-8`) align to a unified `1440px` maximum width.
* **No Duplicate Nested Padding:** Pages rendered inside `MemberLayout`, `AdminLayout`, or `TrainerLayout` rely strictly on the layout shell's `<main>` padding and must not re-apply outer `px-*` / `py-*` padding on their root wrapper.
* **Focused Form Exceptions:** Single-column account settings (`ProfilePage.jsx`) stay at `max-w-4xl mx-auto` (`896px`), and centered authentication / 404 modal cards stay at `max-w-md` (`448px`).

### 2.6 Toast Notification System (`ToastContext.jsx` & `useToast.js`)

* **Placement & Stacking:** Rendered at `z-[9999]` with `10px` (`gap-[10px]`) stack spacing, capped at `3` concurrent notifications:
  * **Desktop (`md:`+):** Anchored `bottom-6 right-6` (`flex-col-reverse items-end`) to clear the top-center Dynamic Island navbar.
  * **Mobile (`< 768px`):** Anchored `top-16 inset-x-4` (`flex-col items-center`) directly below the sticky `h-14` mobile header to clear the bottom 4-tab bar.
* **Obsidian Glass Surface & Motion:** `bg-[#141416]/95 backdrop-blur-xl border border-[#27272A] border-l-2 rounded-xl shadow-[0_16px_40px_rgba(0,0,0,0.75)] px-4 py-3.5 sm:min-w-[320px] max-w-[420px]`, entering via `toast-in` (`translateY(12px) scale(0.98)` $\rightarrow$ `1`), pausing auto-dismiss timers on hover, and tracking remaining duration with a `2px` bottom progress bar.
* **Semantic Accent & Icon Badges:** Crisp `16px` (`w-4 h-4`, `strokeWidth={2}`) Lucide icons inside `32px × 32px` (`w-8 h-8 rounded-lg bg-[#1E1E22]`) badges paired with monospace uppercase micro-eyebrows (`font-mono text-[10px] uppercase tracking-widest`), `Inter` messages (`text-sm font-medium text-[#F4F4F5]`), optional `text-xs text-[#A1A1AA]` detail copy, and minimal `X` dismiss buttons:
  * **Success / Verified:** `CheckCircle2` in `text-emerald-400`, `border-emerald-500/30` badge, `border-l-emerald-500/45` left accent edge, `VERIFIED` eyebrow.
  * **Failure / Danger:** `XCircle` in `text-[#E11D48]`, `border-[#C8102E]/50` badge, `border-l-[#C8102E]/70` left accent edge, `ACTION FAILED` eyebrow.
  * **Warning / Offline Queue:** `AlertTriangle` (or `WifiOff` when `offline: true`) in `text-amber-400`, `border-amber-500/30` badge, `border-l-amber-500/45` left accent edge, `ALERT` / `OFFLINE QUEUE` eyebrow.
  * **Info / System Sync:** `Activity` in `text-[#F4F4F5]`, `border-[#27272A]` badge, `border-l-[#71717A]/50` left accent edge, `SYSTEM` eyebrow.

---

## 3. Media Assets & Performance Budget

Place all static media inside `client/public/media/` so Vite serves them cleanly in both dev and production builds.

| Asset File | Source | Spec & Preprocessing | Placement & Loading Strategy |
| :--- | :--- | :--- | :--- |
| `hero-deadlift.mp4` | `gemini_generated_video_f64d8d33.mp4` | ~3.2 MB, muted, looped | **Landing Hero (`/`).** Render with `autoPlay muted loop playsInline` and CSS `scale-[1.06] origin-top-left` inside `overflow-hidden` to crop out bottom-right watermark. |
| `discipline-strength.mp4` | `gemini_generated_video_80bfadcc.mp4` | **Trim `00:00`–`00:02.4` before saving** (keep `00:02.5`–`00:08.5`, ~2.2 MB), muted, looped | **Landing Section 3 (Strength Block).** Use `preload="none"` and trigger `.play()` via `IntersectionObserver` / `ScrollTrigger` only when scrolled into view. Apply `scale-[1.06] origin-top-left` to crop corner watermark. |
| `discipline-conditioning.webp` | Nano Banana generated image | `4:5` portrait, `< 150 KB` WebP | **Landing Section 3 (Conditioning Block).** `loading="lazy"`. |
| `discipline-mobility.webp` | Nano Banana generated image | `4:5` portrait, `< 150 KB` WebP | **Landing Section 3 (Mobility & Recovery Block).** `loading="lazy"`. |
| `coaching-session.mp4` | `148196-793717922_medium.mp4` | **Compress to `720p` H.264, strip audio (`< 3 MB`)** | **Coaching Portal (`/coaching`) & Landing Ecosystem Preview.** Lazy-loaded with left-to-right `#0B0B0C` gradient overlay (`linear-gradient(90deg, #0B0B0C 35%, rgba(11,11,12,0.35) 100%)`) to mask right-side window glare. |

* **Strict Rule:** Do **NOT** embed background videos on `/dashboard`, `/passes`, `/workouts`, `/attendance`, `/members`, or `/payments`.

---

## 4. Navigation Architecture (Role-Segmented)

### 4.1 Public Floating Glass Navbar (`PublicLayout.jsx`)

* **Positioning:** `fixed top-4 left-1/2 -translate-x-1/2 z-50` wrapping a `w-[92%] max-w-[1440px]` floating pill bar (`h-16 px-6 rounded-full border border-[#27272A] bg-[#0B0B0C]/80 backdrop-blur-md transition-colors duration-[600ms]`).
* **Scroll Behavior (GSAP ScrollTrigger):** After scrolling `80px`, transition smoothly to `bg-[#0B0B0C]/92 border-[#27272A] shadow-lg`.
* **3-Zone Content (Spacious & Uncluttered):**
  1. **Left:** Split Octagon Barbell-Anvil SVG emblem in `#F4F4F5` & `#C8102E` (`BrandLogo.jsx`) + italic `GYMFORGE` (`font-display italic font-extrabold text-xl tracking-wider`). Clicking navigates to `/`.
  2. **Center (3 Links Only on Desktop):** `Disciplines` (`#disciplines`), `Memberships` (`#memberships`), `Workspaces` (`#workspaces`) in `text-sm font-medium text-[#8A8D93] hover:text-[#F4F4F5]`.
  3. **Right:** Optional compact `PwaInstallButton` (icon-only), `Sign In` (`text-sm font-medium text-[#F4F4F5] hover:text-[#C8102E]`), and primary `Join Now` button (`bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold px-4 py-2 rounded-lg`). *(If already authenticated, replace Sign In / Join Now with a single Cherry Red `Dashboard →` button).*

### 4.2 Member Layout (`MemberLayout.jsx`)

* **Desktop Top Floating Bar:** Uses the exact same floating glass shell (`w-[92%] max-w-[1440px] h-16 px-6 rounded-full bg-[#0B0B0C]/80 backdrop-blur-md border border-[#27272A]`), keeping navigation minimal with **4 core links**: `Dashboard` (`/dashboard`), `Passes` (`/passes`), `Workouts` (`/workouts`), `Profile` (`/profile`). *(Coaching stays unified inside the Member Workouts workspace).*
* **Right Utility Cluster:** `PwaInstallButton` (icon), `NotificationBell` dropdown, and a **User Avatar Pill** (`Rahul S.`) opening a dark `#141416` menu with `Profile & Security` (`/profile`) and `Sign Out`.
* **Mobile PWA Bottom Tab Bar (`< 768px`):** Fixed bottom glass bar (`bg-[#0B0B0C]/95 backdrop-blur-lg border-t border-[#27272A] pb-safe`) with 4 equal tabs (`Dashboard`, `Passes`, `Workouts`, `Profile`). Active tab uses `#C8102E` icon + top `2px` Cherry Red indicator line.

### 4.3 Admin & Trainer Layout (`AdminLayout.jsx`, `TrainerLayout.jsx`)

Preserve the existing **collapsible left sidebar + top utility strip** architecture (do **NOT** move Admin/Trainer links into a top navbar), reskinned to Noir Iron:

* **Collapsible Left Sidebar (`w-64` expanded, `w-20` collapsed):**
  * Background: `bg-[#0B0B0C] border-r border-[#27272A]`.
  * Active Link State: `bg-[#141416] text-[#F4F4F5] border-l-[3px] border-[#C8102E]` with `#C8102E` icon tint.
  * Inactive Link State: `text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#141416]/60`.
  * Footer Pins: `Profile` (`/profile`) and `Logout` (`text-rose-400 hover:bg-rose-950/30`).
  * Mobile `< 1024px`: Off-canvas slide-over drawer with `bg-black/75 backdrop-blur-sm` backdrop.
* **Top Utility Strip (`h-16 bg-[#0B0B0C] border-b border-[#27272A]`):**
  * Left: Mobile hamburger trigger + uppercase `font-display` role badge (`ADMIN CONSOLE` / `TRAINER DESK`) + current route breadcrumb.
  * Right: `PwaInstallButton`, `NotificationBell`, and User Avatar pill.

---

## 5. Page-by-Page Blueprint

### 5.1 Public Landing Page (`/`) — 7-Section Narrative Arc

1. **Section 1 — Full-Viewport Cinematic Hero (`min-h-screen`):**
   * Full-bleed `hero-deadlift.mp4` background with `object-cover scale-[1.06] origin-top-left`.
   * Dual gradient vignette so left-aligned typography has maximum contrast:
     * `bg-gradient-to-r from-[#0B0B0C] via-[#0B0B0C]/75 to-transparent`
     * `bg-gradient-to-t from-[#0B0B0C] via-transparent to-[#0B0B0C]/40`
   * Left-aligned content block (`max-w-2xl`):
     * Eyebrow tag: `PERFORMANCE CLUB & OPERATING SYSTEM` (`text-xs tracking-[0.2em] uppercase text-[#C8102E] font-semibold`).
     * Headline: `FORGE STRENGTH. MASTER YOUR TRAINING.` (`font-display text-5xl sm:text-7xl lg:text-8xl font-extrabold text-[#F4F4F5]`).
     * Subheadline: `Precision membership passes, live floor check-ins, 1-on-1 coaching, and structured workout splits built for serious athletes.` (`text-[#8A8D93] text-base sm:text-lg`).
     * Dual CTAs: `Explore Memberships` (`bg-[#C8102E] hover:bg-[#E01536]`) + `Member Sign In` (`bg-[#141416]/80 border border-[#27272A] hover:border-[#8A8D93]`).
2. **Section 2 — Kinetic Discipline Marquee:**
   * Full-width horizontal strip (`border-y border-[#27272A] bg-[#141416]/50 py-4 overflow-hidden`).
   * Seamless infinite horizontal loop (`STRENGTH & HYPERTROPHY • CROSSFIT CONDITIONING • MOBILITY & RECOVERY • 1-ON-1 COACHING • REAL-TIME FLOOR ACCESS`) separated by `#C8102E` diamond dots.
3. **Section 3 — Training Disciplines Editorial (`#disciplines`):**
   * Three alternating 2-column rows (`grid-cols-1 lg:grid-cols-12 gap-10 items-center`) with oversized vertical background watermark text (`STRENGTH`, `ENDURANCE`, `MOBILITY` in `font-display text-[8rem] font-extrabold text-[#141416] select-none pointer-events-none`):
     * **Row 1 (Strength & Hypertrophy):** Plays trimmed `discipline-strength.mp4` inside a `4:5` or `16:10` dark framed container (`rounded-xl border border-[#27272A]`) paired with copy and `View Strength Passes →`.
     * **Row 2 (CrossFit & Conditioning):** Displays `discipline-conditioning.webp` with GSAP ScrollTrigger subtle vertical parallax (`yPercent: -8` to `8`).
     * **Row 3 (Mobility & Recovery):** Displays `discipline-mobility.webp` with matching reveal.
4. **Section 4 — The GymForge Ecosystem (`#workspaces`):**
   * Interactive 3-tab switcher (`Member Mobile PWA`, `Trainer Coaching Hub`, `Executive Admin Desk`) inside a `#141416` showcase container (`border border-[#27272A] rounded-2xl p-6 sm:p-10`).
   * Switching tabs smoothly fades/slides (GSAP) between tailored feature checklists and stylized dark UI preview cards showing live pass tracking, workout checklists, and attendance analytics.
5. **Section 5 — Platform Capabilities Strip:**
   * 4-column metric bar (`bg-[#141416] border-y border-[#27272A]`) with GSAP `ScrollTrigger` count-up numbers:
     * `3` Specialized Role Portals
     * `100%` Real-Time Pass & Queue Sync
     * `16-Week` GitHub-Style Activity Heatmap
     * `< 2 Sec` Express Floor Check-In
6. **Section 6 — Dynamic Membership Passes (`#memberships`):**
   * Fetches live active plans via existing `usePlans()` hook with category filter chips (`All`, plus dynamic categories from API).
   * Renders dark `#141416` pricing cards (`border border-[#27272A] rounded-xl p-6 flex flex-col justify-between`).
   * Highlight the middle / most popular tier with `border-[#C8102E] shadow-[0_0_24px_rgba(200,16,46,0.2)]` and a `MOST POPULAR` Cherry Red badge.
   * Clicking `Select Pass` triggers the existing checkout / auth redirect flow seamlessly.
7. **Section 7 — Multi-Column Athletic Footer:**
   * Background `bg-[#0B0B0C] border-t border-[#27272A] pt-16 pb-10`.
   * 4-Column Grid:
     * **Col 1 (Brand):** GymForge logo, 2-line mission statement, and inline `Install Mobile App (PWA)` button.
     * **Col 2 (Navigation):** Home (`/`), Membership Plans (`/plans`), Member Login (`/login`), Create Account (`/register`).
     * **Col 3 (Training Domains):** Strength & Power, CrossFit & HIIT, Yoga & Mobility, Personal Coaching.
     * **Col 4 (Club Hours & System):** `Mon – Sat: 05:00 AM – 11:00 PM IST`, `Sun: 06:00 AM – 09:00 PM IST`, and a live emerald pulse dot (`All Systems Operational`).
   * Bottom copyright bar with `© 2026 GymForge` and portfolio/engineering stack note.

### 5.2 Authentication Modal Over Landing Page (`/login` & `/register`)

* **Route Behavior:** Keep `/login` and `/register` as dedicated React Router routes wrapped in `GuestRoute` so direct URL visits, bookmarking, and `401` session-expired redirects work identically.
* **Visual Presentation:** Render the dimmed, blurred Landing Page hero (`pointer-events-none select-none opacity-45 blur-sm`) behind a centered `fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0B0C]/75 backdrop-blur-md`.
* **Compact Auth Card (`w-full max-w-md bg-[#141416] border border-[#27272A] rounded-2xl p-6 sm:p-8 shadow-2xl relative`):**
  * Top-right `X` close button (`aria-label="Close authentication modal"`) navigating to `/`.
  * Centered GymForge emblem + `WELCOME BACK` / `JOIN GYMFORGE` (`font-display text-3xl uppercase`).
  * **Segmented Mode Switcher (`bg-[#0B0B0C] p-1 rounded-lg border border-[#27272A] grid grid-cols-2`):** Toggles smoothly between **Sign In** (`/login`) and **Sign Up** (`/register`).
  * **Dark Form Inputs:** `bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] placeholder-[#8A8D93] rounded-lg px-3.5 py-2.5 focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E]`. *(Completely eliminates the old low-contrast grey-on-white inputs).*
  * Full-width Cherry Red submit button (`bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold py-2.5 rounded-lg`).

### 5.3 Role Dashboards & Inner Workspaces (`/dashboard`, `/passes`, `/workouts`, `/attendance`, `/coaching`, `/profile`, `/members`, `/plans`, `/payments`, `/discounts`)

Reskin every workspace component using the unified Noir Iron tokens while preserving 100% of existing business logic:

1. **Welcome Header Banners (Admin, Trainer, Member):**
   * Replace heavy dark-blue boxes with sleek `#141416` cards featuring a subtle left Cherry Red border (`border border-[#27272A] border-l-4 border-l-[#C8102E]`), condensed uppercase greeting (`WELCOME BACK, RAHUL`), and crisp `#1E1E22` action buttons.
2. **KPI Stat Cards (`StatCard.jsx`):**
   * `bg-[#141416] border border-[#27272A] rounded-xl p-5 hover:border-[#3F3F46] transition-colors`.
   * Label in `text-xs uppercase tracking-wider text-[#8A8D93]`; metric in `font-display text-3xl font-bold text-[#F4F4F5]`; icon badge in `bg-[#1E1E22] text-[#C8102E] rounded-lg p-2.5`.
3. **Member Dashboard & Passes (`/dashboard`, `/passes`):**
   * **Hero Pass Card:** Deep `#141416` card with subtle radial crimson corner glow (`radial-gradient(circle at top right, rgba(200,16,46,0.14), transparent 60%)`), `ACTIVE PASS` emerald badge, `font-display` pass title, `DAYS LEFT` counter pill, and `Renew Pass →` Cherry Red button.
   * **Attendance Heatmap (`AttendanceHeatmap.jsx`):** Dark `#141416` container; inactive day cells `#1E1E22`, active workout cells scaled from `#4C0519` $\rightarrow$ `#9F1239` $\rightarrow$ `#C8102E` $\rightarrow$ `#FF2A4B` (Cherry Crimson intensity ramp) so the heatmap integrates natively with the brand palette.
4. **Member Workouts (`/workouts`):**
   * Day-split selector pills (`bg-[#1E1E22]` inactive, `bg-[#C8102E] text-white` active).
   * Exercise checklist rows in `#141416` with custom Cherry Red checkboxes, crisp tabular `Sets × Reps • Rest` pills, and an animated `#C8102E` session completion progress bar.
5. **Trainer Coaching & Workouts (`/coaching`, `/workouts`):**
   * Coaching hero banner integrates `coaching-session.mp4` (`< 3 MB`, lazy-loaded) with left-to-right `#0B0B0C` gradient mask so trainer capacity metrics and `Create Workout Plan` CTAs stay crisp on the left.
   * Client roster cards in `#141416` with live floor presence indicators (`In Gym Now` emerald pulse dot) and 1-click `Assign Routine` / `Attendance` triggers.
6. **Admin Charts (`CategoryDistributionChart.jsx`, `FinancialComparativeChart.jsx`):**
   * Recharts containers styled on `#141416` cards with `#27272A` subtle gridlines, `#8A8D93` axis labels, dark `#0B0B0C` tooltips (`border-[#27272A]`), and bar/donut fills using `#C8102E` (Net Revenue / Primary), `#F4F4F5` (Gross Collections), `#10B981` (Active/Completed), and `#F59E0B` (Queued/Refunds).
7. **Tables, Drawers & Forms (`MemberDrawer`, `CheckoutModal`, `MockPaymentGatewayModal`, `ProfilePage`):**
   * **Tables:** `bg-[#141416]` wrapper, `bg-[#1E1E22]/60` header row (`text-xs uppercase tracking-wider text-[#8A8D93]`), `divide-y divide-[#27272A]`, hover row `hover:bg-[#1E1E22]/50`.
   * **Slide-Over Drawers & Modals:** `bg-[#141416] border-l border-[#27272A]` (or full `border` for modals) with `bg-black/75 backdrop-blur-sm` overlay, preserving the `top-16` navbar clearance rule on `MemberDetailDrawer`.
   * **Forms (`ProfilePage.jsx` & all CRUD Modals):** All `<input>`, `<select>`, and `<textarea>` controls standardized to `bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] placeholder-[#8A8D93] focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E]`.

---

## 6. GSAP & ScrollTrigger Choreography Plan

Install `gsap` in `client/package.json` (`npm install gsap`) and register `ScrollTrigger` once inside a shared helper `client/src/utils/gsapConfig.js`.

### 6.1 Landing Page Animations (Cinematic)
* **Hero Entrance (`gsap.timeline` on mount):** Staggered `y: 28, opacity: 0` $\rightarrow$ `y: 0, opacity: 1` (`duration: 0.75, ease: "power3.out", stagger: 0.1`) across eyebrow, headline, subtext, and CTAs.
* **Discipline Marquee:** Smooth infinite `xPercent: -50` tween (`repeat: -1, ease: "none", duration: 24`), pausing on hover.
* **Editorial Discipline Reveals (`ScrollTrigger`):** Each discipline row triggers at `start: "top 80%"` with `once: true` (`y: 36, opacity: 0` $\rightarrow$ `0, 1`), plus subtle `scrub: 1` parallax on the oversized background watermark text (`yPercent: -15` to `15`).
* **Platform Metrics Count-Up (`ScrollTrigger`):** Numeric values animate from `0` to target value (`duration: 1.4, ease: "power2.out"`) when scrolled into view (`once: true`).
* **Pricing Cards Stagger (`ScrollTrigger`):** Cards animate in with `stagger: 0.12, y: 24, opacity: 0` at `start: "top 82%"`.

### 6.2 Dashboard & App Animations (Fast Tactical — Zero Scroll-Jacking)
* **KPI Grid Stagger:** On dashboard data load, KPI cards stagger in quickly (`duration: 0.35, stagger: 0.05, y: 12, opacity: 0, ease: "power2.out"`).
* **KPI Number Count-Up:** Subtle `0.6s` numeric tween on primary currency and pass counters.
* **Auth Modal Entrance:** Crisp `scale: 0.96, opacity: 0` $\rightarrow$ `scale: 1, opacity: 1` (`duration: 0.25, ease: "power2.out"`).
* **Reduced Motion Respect:** Wrap animations in `gsap.matchMedia()` checking `(prefers-reduced-motion: no-preference)` so accessibility preferences are respected automatically.

---

## 7. Phased Execution Order for Antigravity

Execute the redesign in **5 incremental, testable steps**—verifying `npm run client:build` and `npm test` after each step:

1. **Step 1 — Tokens, Fonts & Base UI Primitives:**
   * Add `Barlow Condensed` & `Inter` to `client/index.html`.
   * Update `client/tailwind.config.js`, `client/src/index.css`, and PWA manifest theme colors (`#0B0B0C`).
   * Reskin `client/src/components/ui/*` (`button`, `input`, `textarea`, `select`, `card`, `tabs`, `StatusBadge`, `StatCard`, `RouteLoadingSpinner`, `SplashLoader`) and install `gsap`.
2. **Step 2 — Navigation Shells & Auth Modal:**
   * Rebuild `PublicLayout.jsx` (floating glass header + 4-column athletic footer).
   * Reskin `MemberLayout.jsx` (floating glass top bar + Cherry Red mobile bottom tab bar), `AdminLayout.jsx`, and `TrainerLayout.jsx` (Noir Iron collapsible sidebar + top utility strip).
   * Refactor `LoginPage.jsx` and `RegisterPage.jsx` into the centered floating glass modal over the blurred landing backdrop.
3. **Step 3 — Landing Page (`PublicLandingPage.jsx`) & Media Integration:**
   * Place preprocessed assets in `client/public/media/`.
   * Implement the 7-section narrative landing page with GSAP + ScrollTrigger choreography and lazy-loaded section video.
4. **Step 4 — Role Dashboards (`/dashboard`):**
   * Reskin `AdminDashboard.jsx`, `TrainerDashboard.jsx`, `MemberDashboard.jsx`, Recharts themes, and `AttendanceHeatmap.jsx` (Cherry Crimson scale) with fast tactical GSAP card reveals.
5. **Step 5 — Inner Workspaces, Modals & Regression Verification:**
   * Reskin `/passes`, `/workouts`, `/attendance`, `/coaching`, `/profile`, `/members`, `/plans`, `/payments`, `/discounts`, and all modals/drawers (`CheckoutModal`, `MockPaymentGatewayModal`, `MemberDetailDrawer`).
   * Run full Vitest suite (`npm test`) and production Vite build (`npm run client:build`) to confirm zero regressions.