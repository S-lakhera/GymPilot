# GymPilot — Project Context

## 1. Project Overview

**Project Name:** GymPilot  
**Project Type:** Full-Stack Gym Management Platform  
**Project Description:** A web-based gym management platform that allows gym administrators to manage members, trainers, membership plans, subscriptions, payments, attendance, and workout plans.

GymPilot is being developed as a portfolio project to demonstrate practical knowledge of relational database management, SQL, backend engineering, REST API development, and full-stack application development.

The primary learning objective is to gain practical experience with MySQL and understand how relational databases are designed, queried, optimized, and integrated into real-world backend applications.

This project should prioritize clean architecture, relational database design, data integrity, maintainability, and meaningful business logic rather than unnecessary features.

---

## 2. Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios

### Backend

- Node.js
- Express.js
- JavaScript
- JWT Authentication
- bcrypt for password hashing
- express-validator for request validation

### Database

- MySQL 8
- mysql2 Node.js package
- MySQL connection pooling
- MySQL Workbench for database management and visualization

### Development Tools

- Git and GitHub
- Postman
- VS Code / Antigravity IDE
- npm

**Important:** Use native SQL queries through mysql2. Do not introduce Prisma, Sequelize, TypeORM, or another ORM.

The objective is to develop a strong understanding of SQL and relational database operations by writing actual SQL queries.

---

## 3. Application Roles

The application will initially support three roles.

### Admin

- Manage gym members.
- Manage trainers.
- Create and update membership plans.
- Assign membership plans to members.
- Manage subscriptions.
- View and manage payment records.
- Monitor attendance.
- Access dashboard statistics and reports.

### Trainer

- View assigned members.
- View member information.
- Create and manage workout plans.
- View assigned workout routines.

### Member

- View personal profile.
- View current membership details.
- View subscription history.
- View payment history.
- View assigned workout plans.
- View attendance history.

Role-based access control must be implemented on the backend. Frontend route protection alone is not sufficient.

---

## 4. Core Application Modules

The initial application will contain the following modules:

1. Authentication
2. Users / Members
3. Trainers
4. Membership Plans
5. Subscriptions
6. Payments
7. Dashboard and Statistics

Additional modules will be introduced in later development phases:

8. Attendance Management
9. Workout Plan Management
10. Trainer-Member Assignment
11. Reports and Analytics

Do not implement all modules simultaneously. Follow the development roadmap.

---

## 5. Database Design Principles

MySQL is the primary database of this application.

Database design must follow relational database principles.

### Initial entities

- users
- trainer_profiles
- plans
- subscriptions
- payments
- attendance
- workout_plans
- exercises
- workout_exercises
- trainer_member_assignments

These are proposed entities, not a finalized schema.

The agent must analyze relationships and business requirements before generating SQL table definitions.

### Important database rules

1. Every table must have an appropriate primary key.
2. Use foreign keys to establish relational integrity.
3. Use appropriate data types for every column.
4. Apply NOT NULL, UNIQUE, DEFAULT and CHECK constraints wherever appropriate.
5. Avoid unnecessary duplication of data.
6. Follow database normalization principles (1NF, 2NF and 3NF).
7. Use indexes for frequently queried columns where justified.
8. Avoid storing multiple values in a single column.
9. Preserve historical subscription and payment records.
10. Use appropriate DECIMAL types for monetary values.
11. Store timestamps consistently and define a clear timezone policy.
12. Use parameterized queries to prevent SQL injection.

### Important relational considerations

- A user can have multiple subscriptions over time.
- A membership plan can be associated with multiple subscriptions.
- A trainer can be assigned to multiple members.
- A member can have multiple workout plans.
- A workout plan can contain multiple exercises.
- A subscription can have associated payment records.

The exact cardinalities and foreign key relationships must be finalized during database design.

### Transaction management

Transactions must be used for operations that involve multiple dependent database changes.

For example, creating a subscription and recording its corresponding payment should be handled atomically where applicable.

If one operation fails, the entire transaction must roll back.

The agent must pay particular attention to ACID properties and data consistency.

---

## 6. Backend Architecture

The backend must follow a modular five-layer architecture.

**Route → Controller → Service → Repository → Model**

### Layer responsibilities

**Routes**

- Define API endpoints.
- Apply authentication and authorization middleware.
- Attach validation middleware.

**Controllers**

- Handle HTTP requests and responses.
- Extract request data.
- Call appropriate service methods.
- Return consistent API responses.

**Services**

- Implement business logic.
- Coordinate multiple repository operations.
- Handle transaction workflows.
- Enforce business rules.

**Repositories**

- Contain SQL queries.
- Communicate with the MySQL database.
- Handle database operations.
- Use mysql2 connection pools and transactions.

**Models**

- Define database entity representations and relevant constants.
- Keep database-related structure organized.
- Do not introduce an ORM.

The service layer must not contain raw SQL queries. Database queries belong in the repository layer.

### Dashboard Module Architecture (Milestone 4.4)

All dashboard aggregation operations reside in a dedicated, unified dashboard module: `dashboardRoutes.js` → `dashboardController.js` → `dashboardService.js` → `dashboardRepository.js`.

#### 1. Role-Specific Endpoints
GymPilot strictly exposes three role-specific dashboard endpoints:
- `GET /api/dashboard/admin` (Admin only)
- `GET /api/dashboard/trainer` (Trainer only)
- `GET /api/dashboard/member` (Member only)

*(Note: A duplicate or unified `/api/dashboard` route is strictly prohibited).*

#### 2. Authentication & RBAC Authorization
- Every dashboard route requires `verifyToken` authentication and `requireRoles('admin' | 'trainer' | 'member')`.
- Missing or invalid token returns `401 Unauthorized`.
- Authenticated user with mismatched role returns `403 Forbidden`.
- Authenticated user with matching role returns `200 OK`.
- Never rely on frontend checks for backend security.

#### 3. Strict User Data Isolation
- Dashboard queries derive identity exclusively from `req.user.id` and `req.user.role`.
- Never accept a client-supplied user ID parameter to determine dashboard scope.
- Admin dashboard retrieves authorized gym-wide aggregates and financial logs.
- Trainer dashboard retrieves records scoped strictly to the authenticated trainer.
- Member dashboard retrieves records scoped strictly to the authenticated member.

#### 4. Dashboard SQL Aggregation Principles
- Native MySQL queries via `mysql2/promise`.
- Leverage conditional aggregation (`COUNT(CASE WHEN ... THEN 1 END)`, `SUM(...)`), `COALESCE`, `LEFT JOIN`, and targeted subqueries.
- Never fetch complete table collections into Node.js to compute metrics. Avoid N+1 queries.
- Avoid multi-table 1:N joins that cause cartesian row multiplication and inflate financial or membership totals; use separate targeted queries.
- Clearly distinguish **Gross Completed Payments** from **Net Revenue** (Net Revenue = Completed Payments − Completed Refunds). Never label gross receipts as net revenue.
- Filter out soft-deleted records (`deleted_at IS NULL`) and enforce status business rules.
- Self-healing bounds: Ensure queries calculate active/expiring/expired subscriptions correctly even if the daily status sync cron has not executed yet.
- Limit and paginate recent activity and transaction feeds.

#### 5. Backend-First Scope
- Backend dashboard module, SQL aggregations, and automated tests are implemented in this milestone. Frontend navigation and PWA requirements serve as architectural context for Phase 5.

### Subscription Status Maintenance & Synchronization Lifecycle

The subscription lifecycle includes automated status transitions (active expiry, queued activation, stale checkout purge).

#### 1. Maintenance Endpoint (`POST /api/subscriptions/sync-statuses`)
- Administrative maintenance endpoint (`subscriptionService.syncStatuses()`) that performs batch database reconciliation:
  1. **Expiry Transition:** Updates subscriptions where `status = 'active'` and `end_date < CURRENT_DATE` to `status = 'expired'`.
  2. **Queued Promotion:** Promotes subscriptions where `status = 'queued'` and `start_date <= CURRENT_DATE` to `status = 'active'`, verifying no active subscription is concurrently running in that plan category.
  3. **Stale Checkout Purge:** Cancels uncompleted `pending_payment` checkouts and transitions corresponding `PENDING` payments older than 24 hours to `FAILED`.

#### 2. Invocation Architecture: External Trigger vs In-Process Scheduler
- **Current Model (On-Demand / External Cron Hook):** Status maintenance is exposed as a protected Admin HTTP endpoint (`POST /api/subscriptions/sync-statuses`). It is intentionally **not run by an in-process Node.js scheduler** (`node-cron` or `setInterval`) at this stage.
  - Keeps the Node.js API server completely stateless.
  - Prevents race conditions and duplicate job runs when the application runs across multiple clustered processes or horizontal containers.
  - In staging/production environments, this endpoint is invoked on a scheduled cadence (e.g. daily at 00:01 IST) by external infrastructure schedulers (such as Linux `crontab`, AWS EventBridge, cloud cron runners, or Admin dashboard maintenance actions).

#### 3. Self-Healing Query Design
- To ensure continuous accuracy regardless of whether the maintenance job has run, all dashboard and subscription read queries use **self-healing calendar date bounds**:
  - `active`: requires both `status = 'active'` and `start_date <= CURRENT_DATE AND end_date >= CURRENT_DATE`.
  - `expired`: includes both `status = 'expired'` and `(status = 'active' AND end_date < CURRENT_DATE)`.
- This ensures metrics, member gym access, and financial feeds remain 100% accurate in real time without hard dependency on cron timing.

---

## 7. Frontend Architecture

Follow a modular frontend architecture:

**API → Hooks → State → UI**

Responsibilities:

- API: Centralized Axios instances and API functions.
- Hooks: Reusable application logic and data fetching.
- State: Shared authentication and application state.
- UI: Components, pages, layouts and reusable interface elements.

The frontend should have separate layouts and protected routes based on user roles.

Maintain reusable components and avoid unnecessarily large components.

### Frontend Role-Aware Navigation & PWA Specification

#### 1. Public Landing Page & Route Map
- `/`: Public landing page accessible to all users. Authenticated users can freely revisit `/` via the GymPilot logo or Home link; they are not forced away.
- `/login`: User authentication page.
- `/register`: Public new member registration.
- `/app`: PWA entry point and authentication restoration gate.
- `/dashboard`: Single unified dashboard route resolved dynamically per role (`admin`, `trainer`, `member`) via `DashboardDispatcher`.

#### 2. Navbar Role-Aware Dashboard Redirection
The shared navigation bar displays a dynamic "Dashboard" button. When clicked, authenticated users navigate directly to `/dashboard`. Under this single URL, `DashboardDispatcher` evaluates `user.role` from `AuthContext` and renders the appropriate role layout and view:
- `admin` $\rightarrow$ `<AdminLayout><AdminDashboard /></AdminLayout>`
- `trainer` $\rightarrow$ `<TrainerLayout><TrainerDashboard /></TrainerLayout>`
- `member` $\rightarrow$ `<MemberLayout><MemberDashboard /></MemberLayout>`

Each dashboard view independently requests its corresponding backend endpoint (`/api/dashboard/admin`, `/api/dashboard/trainer`, or `/api/dashboard/member`).

#### 3. PWA Entry Point (`/app`) & Startup Flow
Configured PWA manifest:
```json
{
  "start_url": "/app",
  "scope": "/",
  "display": "standalone"
}
```
**Startup Lifecycle:**
1. Display a clean loading / splash indicator (`SplashLoader`).
2. Attempt silent session restoration by calling `POST /api/auth/refresh` (the browser automatically sends the HttpOnly refresh token cookie).
3. If refresh succeeds:
   - Store new access token in frontend memory.
   - Fetch authenticated profile via `GET /api/auth/me`.
   - Read user role and navigate directly to `/dashboard`, where `DashboardDispatcher` renders the role-tailored view without URL redirection.
4. If refresh fails (session expired, revoked, or non-existent):
   - Clear any stale frontend authentication state.
   - Redirect to `/login` or public `/`.
5. Support direct deep-linking and browser page refreshes seamlessly without re-prompting active users.

#### 4. Centralized Axios Authentication & Refresh Interceptor
- Single centralized Axios client instance.
- Request interceptor automatically attaches in-memory access token via `Authorization: Bearer <token>`.
- Response interceptor intercepts `401 Unauthorized`.
- Implements a **single-flight refresh mutex/promise queue** to prevent multiple concurrent requests from triggering redundant token refresh calls.
- Retries the failed original request once after token rotation.
- Re-entrancy guards prevent infinite refresh retry loops.
- Clears auth state and redirects to login if refresh fails.

---

## 8. Coding Standards

1. Use JavaScript consistently throughout the project.
2. Use ES modules.
3. Follow consistent naming conventions.
4. Use async/await for asynchronous operations.
5. Handle errors centrally.
6. Validate all incoming request data.
7. Never expose passwords or sensitive authentication information in API responses.
8. Never store passwords in plain text.
9. Never construct SQL queries by directly concatenating user input.
10. Use environment variables for secrets and configuration.
11. Keep controllers thin and business logic inside services.
12. Keep repositories focused on database operations.
13. Avoid unnecessary abstractions and overengineering.
14. Write meaningful comments only where logic needs clarification.

---

## 9. SQL Learning Objectives

This project must provide practical exposure to the following concepts:

### Fundamentals

- CREATE, ALTER and DROP
- INSERT, UPDATE and DELETE
- SELECT and filtering
- ORDER BY and LIMIT
- DISTINCT

### Relational Database Concepts

- Primary keys and foreign keys
- One-to-one relationships
- One-to-many relationships
- Many-to-many relationships
- Database normalization
- Constraints and referential integrity

### Intermediate SQL

- INNER JOIN
- LEFT JOIN
- RIGHT JOIN
- GROUP BY
- HAVING
- Aggregate functions
- Subqueries

### Advanced SQL

- Transactions
- ACID properties
- Indexes and composite indexes
- Views
- Stored procedures
- EXPLAIN
- Query optimization
- Concurrent database operations
- Row-level locking

The agent should explain relevant SQL concepts when implementing database-related features, especially when a design decision involves trade-offs.

---

## 10. Development Roadmap

Development must follow these phases.

### Phase 1: Requirements and Planning [COMPLETED]

- [x] Define application requirements (Documented in `docs/requirements.md`).
- [x] Finalize user roles and permissions (Admin, Trainer, Member RBAC matrix).
- [x] Identify modules (Core 1-7 for Phase 2-4; Extended modules for Phase 6).
- [x] Define business rules (Multi-subscription, category overlap prohibition, queued renewals, atomic payments, Asia/Kolkata timezone, hybrid deletion policy).
- [x] Prepare database ER diagram (Documented in `docs/erd.md` with Mermaid diagram & data dictionary).
- [x] Finalize initial relational entities (users, member_profiles, trainer_profiles, plan_categories, plans, subscriptions, payments).
- [x] Scaffold repository architecture: `server/server.js` at root, 5-layer backend hierarchy, role-segmented client hierarchy, and `docs/` suite.

### Phase 2: Database Design [COMPLETED]

- [x] Configure MySQL and connection pool (`server/src/config/db.js` with IST +05:30 and dateStrings).
- [x] Create the GymPilot database (`gympilot_db`).
- [x] Design tables and relationships (7 Core tables in `server/database/schema.sql`).
- [x] Define constraints (PKs, FKs, UNIQUE, NOT NULL, CHECK, CASCADE on 1:1 profiles, RESTRICT on financial/historical).
- [x] Apply normalization (3NF normalized plan_categories, 1:1 extension tables, atomic transactions).
- [x] Create purpose-built indexes (login email O(1), overlap checks, daily expiry status, revenue date ranges).
- [x] Insert sample data (`server/database/seeds.sql` with affordable Indian rates, diverse member lifecycles, Password@123).
- [x] Test important SQL queries (13 verified queries in `server/database/queries.sql` with EXPLAIN execution plan analysis).
- [x] Provide database runner scripts (`npm run db:init`, `npm run db:seed`, `npm run db:reset`).

### Phase 3: Backend Foundation [COMPLETED]

- [x] Initialize Express application with cookie-parser, CORS credentials, and Swagger UI (`/api/docs`).
- [x] Configure environment variables (Dual JWT access/refresh secrets, cookie secret, CORS origin, IST timezone).
- [x] Establish MySQL connection pooling with higher-order `withTransaction` ACID runner.
- [x] Implement centralized error handling (`AppError` hierarchy, MySQL 1062/1452/1451 mapping, JSend envelope).
- [x] Implement authentication infrastructure (Dual JWT access/refresh tokens, SHA-256 token hashing, `refresh_tokens` MySQL table, `verifyToken` middleware).
- [x] Implement role-based authorization (`requireRoles` middleware supporting Admin, Trainer, and Member RBAC).
- [x] Establish modular five-layer architecture utilities (`validateRequest` gate, `asyncHandler`, `ApiResponse`, Model enums).
- [x] Integrate Swagger UI documentation (`/api/docs`) and OpenAPI 3.0 spec.
- [x] Build automated test suite using Jest + Supertest (`npm test` — 22/22 tests passing).

### Phase 4: Core Backend Development [COMPLETED]

Staged Delivery:

- [x] **Milestone 4.1: Authentication & User/Member Management [COMPLETED]**
  - Public registration (`POST /api/auth/register`) with atomic user + member_profile + refresh session creation and auto-login.
  - Login (`POST /api/auth/login`) with Dual JWT (access token in body, HttpOnly cookie for refresh token).
  - Token refresh with rotation & reuse detection (`POST /api/auth/refresh`).
  - Logout (`POST /api/auth/logout`) with session revocation.
  - Current user & profile retrieval (`GET /api/auth/me`).
  - Change password with multi-session revocation (`PATCH /api/auth/change-password`).
  - Member profile management & non-blocking completeness (`GET & PATCH /api/users/profile`).
  - Admin member management (`GET /api/users/members`, `GET /api/users/members/:id`, `PATCH /api/users/members/:id/status`).
  - Automated test suite: `tests/auth.test.js` and `tests/users.test.js` (45/45 tests passing).
- [x] **Milestone 4.2: Trainers & Plan Categories / Plans [COMPLETED]**
  - Admin-only trainer provisioning (`POST /api/trainers`) creating `users` (`role = 'trainer'`) and `trainer_profiles` atomically.
  - Trainer roster listing (`GET /api/trainers`) with pagination, search, and dynamic field visibility (scrubs `monthlySalary` for non-admins).
  - Trainer detail lookup (`GET /api/trainers/:id`) and updates (`PATCH /api/trainers/:id`) with role-based field restrictions.
  - Trainer account activation/deactivation toggle (`PATCH /api/trainers/:id/status`).
  - Dynamic plan categories management (`POST, GET, PATCH /api/categories`, `PATCH /api/categories/:id/status`) with duplicate name checks.
  - Membership plans management (`POST, GET, PATCH /api/plans`, `PATCH /api/plans/:id/status`) with duration, pricing, and category validation.
  - Automated test suite: `tests/trainers.test.js` and `tests/plans.test.js` (78/78 total suite tests passing).
- [x] **Milestone 4.3: Subscriptions & Payments (ACID Concurrency & Promotional Engine)**
  - Schema updates: added `discounts`, `discount_plans`, and `refunds` tables; extended `subscriptions` and `payments` with pricing snapshots and two-phase lifecycle statuses.
  - Promotional discount engine (`POST, GET, PATCH, DELETE /api/discounts`) supporting percentage/fixed discounts, max caps, min purchase thresholds, plan-specific eligibility, global usage limits, and per-user redemption limits.
  - Subscription lifecycle & concurrency row locking (`POST /api/subscriptions/quote`, `POST /api/subscriptions/checkout`, `GET /api/subscriptions`, `GET /api/subscriptions/:id`) with pessimistic write locks (`FOR UPDATE`), sequential renewal queuing, and cross-category isolation.
  - Two-phase payment confirmation and webhooks (`POST /api/payments/confirm`, `POST /api/payments/webhook`, `GET /api/payments`, `GET /api/payments/my`, `GET /api/payments/:id`) with idempotent verification, subscription promotion, and discount counter increments.
  - Dedicated refunds and cancellation governance (`POST /api/refunds`, `GET /api/refunds/payment/:paymentId`, `PATCH /api/subscriptions/:id/cancel`, `POST /api/subscriptions/sync-statuses`) with strict ceiling checks, queued renewal promotion, and automated maintenance sync.
  - Complete automated test coverage across 9 test suites with 125/125 passing tests (`tests/discounts.test.js`, `tests/subscriptions.test.js`, `tests/payments.test.js`, `tests/refunds.test.js`).
- [x] **Milestone 4.4: Role-Tailored Dashboards & Status Maintenance Architecture**
  - Modular dashboard architecture: dedicated `dashboardRoutes.js` -> `dashboardController.js` -> `dashboardService.js` -> `dashboardRepository.js`.
  - Role-specific endpoints: `GET /api/dashboard/admin` (Admin overview & financials), `GET /api/dashboard/trainer` (Trainer profile & allocations), `GET /api/dashboard/member` (Member passes, renewals & completeness). Unified `/api/dashboard` route explicitly prohibited and returns 404.
  - Strict RBAC & Data Isolation: endpoints derive identity strictly from `req.user.id` and `req.user.role`; 401 for unauthenticated, 403 for mismatched roles.
  - Financial integrity: distinct separation of Gross Completed Payments from Net Revenue (Net Revenue = Completed Payments − Completed Refunds); separate targeted SQL aggregate queries avoid cartesian product inflation.
  - Status maintenance model: exposed via Admin `POST /api/subscriptions/sync-statuses` intended for external schedulers / on-demand triggers (no in-process cron).
  - Self-healing bounds: queries accurately calculate active, expiring (within 7 days), and expired subscriptions using calendar date logic even if the daily status sync cron has not executed.
  - Profile completeness: dynamically computes member profile completion percentage and field-level breakdown.
  - Phase 6 stubs: structured empty trainer allocations (`totalAssignedMembers`, `assignedMembers`, `upcomingSessions`) ready for future attendance/assignment modules.
  - Comprehensive automated test coverage: `tests/dashboard.test.js` passing with 14 new integration tests (10 test suites, 139/139 total tests passing).

Test every module using Postman.

### Phase 5: Frontend Development [COMPLETED]

Follows the architectural flow: **API → Hooks → State → UI**.

- [x] **Milestone 5.1: Frontend Foundation & Tooling Scaffolding**
  - Scaffolded Vite + React 18 client application in `client/` with ESM module configuration.
  - Configured root concurrent process orchestration (`npm run dev` boots both server & client via `concurrently`, `npm run client`, `npm run client:build`).
  - Configured Vite development reverse proxy forwarding `/api` calls directly to Express backend on `http://localhost:5001`.
  - Implemented agreed Dark Athletic + Clean Workspace design system in `client/tailwind.config.js`: brand dark (`#0F172A`), brand surface (`#1E293B`), emerald accent (`#34D399`), lime accent (`#A3E635`), workspace canvas (`#F8FAFC`), card surfaces (`#FFFFFF`), neutral borders (`#E2E8F0`), and semantic status colors.
  - Installed `@tailwindcss/forms` and `@tailwindcss/typography` plugins.
  - Installed core runtime dependencies: `react-router-dom`, `axios`, `lucide-react`, `clsx`, `tailwind-merge`.
  - Built foundational utilities: `cn.js` (Tailwind class merging), `formatters.js` (currency INR `₹`, date IST, days remaining), and `constants.js` (routes, roles, statuses).
  - Built base application shell, branded `SplashLoader.jsx` component, and interactive foundation preview dashboard in `App.jsx`.
  - Verified clean production build bundle (`vite build` passing with zero errors).
- [x] **Milestone 5.2: API Layer & Centralized Authentication Architecture**
  - Centralized Axios client (`src/api/axiosClient.js`) with relative `baseURL: '/api'`, `withCredentials: true`, and in-memory access token injection (`Authorization: Bearer <token>`).
  - Single-flight refresh mutex queue preventing duplicate refresh storms when multiple concurrent requests receive 401s; buffers and replays pending calls upon successful token rotation.
  - Centralized terminal session teardown: catches 401 on refresh and triggers an AuthContext callback to reset in-memory state and navigate to `/login?session_expired=true` using `{ replace: true }`.
  - Distinguishes terminal 401s from transient network/5xx server errors (retains session state during temporary connectivity interruptions).
  - Normalized Auth API service module (`src/api/authApi.js`) with JSend unwrapping and standardized error payloads (`{ message, code, errors, status }`).
  - AuthContext (`src/context/AuthContext.jsx`) and `useAuth` hook managing in-memory tokens, user identity, profile state, and startup silent session restoration.
  - Branded full-screen `SplashLoader` on initial app boot during silent session restoration (`isRestoring === true`), preventing UI flicker and unauthenticated layout jumps.
  - Interactive Auth Testbench in `App.jsx` for live testing of Admin, Trainer, and Member sessions, token rotation, profile fetching, and logout.
  - Verified clean production client bundle compilation (`vite build` passing with zero errors).
- [x] **Milestone 5.3: Layouts, Routing & Role-Aware Navigation**
  - Implemented single flat route hierarchy without role prefixes in browser URLs (`/`, `/login`, `/register`, `/app`, `/dashboard`, `/profile`, `/members`, `/passes`, `/schedule`).
  - Built `ToastContext` (`src/context/ToastContext.jsx`) and floating auto-dismissing notification system (`useToast` hook) with variant styling (`success`, `warning`, `danger`, `info`) and slide-in animations.
  - Built comprehensive route guards:
    - `ProtectedRoute.jsx`: Authentication check with full-screen `SplashLoader` during session restoration; preserves deep links via `state.from`.
    - `RoleRoute.jsx`: Role-restriction verification with warning toast alert on unauthorized access and redirect to `/dashboard`.
    - `GuestRoute.jsx`: Redirects already authenticated visitors away from `/login` and `/register` to `state.from` or `/dashboard`.
    - `PwaGateway.jsx`: Dedicated `/app` PWA start URL restoring session via HttpOnly cookie and routing to `/dashboard` or `/login`.
  - Built role-segregated structural layouts:
    - `PublicLayout.jsx`: Dark athletic header, brand logo (navigates to `/`), public links, and role-aware action buttons.
    - `AdminLayout.jsx`: Desktop sidebar with collapse toggle, off-canvas mobile drawer with backdrop, and top administrative bar.
    - `TrainerLayout.jsx`: Dedicated trainer workspace navigation and schedule quick links.
    - `MemberLayout.jsx`: Hybrid navigation with desktop sticky header and fixed **mobile bottom tab bar** (`Dashboard`, `Passes`, `Workouts`, `Profile`) with notch safe-area support.
  - Built `DashboardDispatcher.jsx` resolving Admin, Trainer, or Member dashboard directly under the common `/dashboard` URL without URL redirection.
  - Built `ProfileDispatcher.jsx` wrapping user profile inside their active role layout.
  - Built core page shells and route-probe test components (`PublicLandingPage`, `LoginPage`, `RegisterPage`, `NotFoundPage`, `ProfileShell`, `AdminDashboardShell`, `TrainerDashboardShell`, `MemberDashboardShell`, `MembersManagementShell`, `MemberPassesShell`, `TrainerScheduleShell`).
  - Wired `BrowserRouter`, `ToastProvider`, `AuthProvider`, and `AppRoutes` in `App.jsx`.
  - Verified clean production client bundle compilation (`vite build` passing with zero errors) and all 10 backend integration test suites (139 tests passing).
- [x] **Milestone 5.4: Authentication Pages & Profile Management**
  - Refactored `userService.updateOwnProfile()` to be role-aware with field allowlists and accurate role completeness reporting (`isProfileComplete`).
  - Installed runtime dependencies (`react-hook-form`, `zod`, `@hookform/resolvers`) and Vitest testing utilities (`vitest`, `@testing-library/react`).
  - Built accessible shadcn/ui Base primitives (`button`, `input`, `textarea`, `select`, `field`, `tabs`, `card`) using GymPilot's Dark Athletic tokens.
  - Implemented reusable Zod validation schemas (`authSchemas.js`, `profileSchemas.js`) with calendar date checks, number preprocessing, co-dependent emergency contact validation, and backend error mapping.
  - Built API clients `userApi.js` and `trainerApi.js`; extended `AuthContext` with synchronous profile update (`updateUserProfile`) and local session termination (`clearLocalSession`).
  - Refactored `LoginPage.jsx` and `RegisterPage.jsx` with React Hook Form, Zod validation, password visibility toggles, and preserved destination navigation.
  - Implemented full-featured role-tailored profile workspace (`ProfilePage.jsx`, `MemberProfileForm`, `TrainerProfileForm`, `AdminProfileForm`, `ChangePasswordForm`) with tabbed navigation, dirty state protection, privacy notes, and immediate session termination on password change.
  - Comprehensive testing suite: Vitest component and unit tests (26/26 passing across 8 test suites) covering all role profile forms, authentication pages, WAI-ARIA tab roving focus/arrow/Home/End navigation, and response unpacking alongside 100% passing backend regression suite (10 test suites, 141 tests covering end-to-end optional field clearing to NULL).
- [x] **Milestone 5.5: Role-Specific Dashboards**
  - Backend profile completeness alignment: corrected `getMemberProfileCompleteness()` denominator strictly to 5 required fields (phone, dateOfBirth, gender, emergencyContactName, emergencyContactPhone), treating health conditions strictly as optional; verified via backend test suite (10 suites, 142/142 tests passing).
  - Client charting & API: installed `recharts@3.10.1`, built typed `dashboardApi.js`, and implemented `useDashboard.js` hook with AbortController unmount cleanup, duplicate request guards, manual refresh, and zero automated status sync on mount.
  - Reusable dashboard components: `StatCard`, `StatusBadge`, `CategoryDistributionChart` (Recharts Donut), `FinancialComparativeChart` (Recharts Bar comparing Today, MTD, All-Time), `SystemMaintenanceCard` (on-demand status sync with confirmation modal, disabled repeat clicks, exact reconciliation toast, and auto-refresh), `AdminRecentTransactionsTable`, `RecentMembersTable`, and `DashboardSkeleton`.
  - Member multi-subscription portal: `HeroPassCard` for priority nearest-expiring pass (with MySQL `DATEDIFF` countdown and warning banner), `SecondaryPassGrid` for concurrent active passes, `QueuedRenewalsCard` for future passes, category-independent renewal CTA logic, `ProfileCompletenessBanner` driven by 5 required fields, and personal `MemberPaymentReceiptsTable`.
  - Trainer coaching workspace: `CoachProfileCard` with accurate account status ("Active Account", avoiding militaristic terminology), and `Phase6RoadmapCard` with clear client allocation and session stubs (`/schedule` badged as preview/probe).
  - Role-aware dispatching: wired `AdminDashboard`, `TrainerDashboard`, and `MemberDashboard` under unified `/dashboard` in `DashboardDispatcher.jsx`.
  - Automated testing & production build: 13 Vitest suites (41/41 tests passing) covering all role dashboards, API client, hooks, multi-pass logic, and maintenance operations alongside clean production client build (`npm run client:build`).
- [x] **Milestone 5.6: Core Application Pages (Memberships, Plans, Payments & Members)**
  - **Milestone 5.6.1 (Plan Catalog & In-Place Checkout):**
    - Client API clients `planApi.js`, `paymentApi.js`, `subscriptionApi.js` with JSend unwrapping and mock payment gateway endpoints (`/api/payments/checkout/simulate`).
    - Custom hooks `usePlans.js` (category filtering, plan cards) and `useCheckout.js` (quote calculation, coupon application, gateway orchestration).
    - Components: `CategoryFilterChips`, `PlanCatalogCard`, `CheckoutModal`, `DiscountCouponInput`, `SchedulingNotice`, and accessible `MockPaymentGatewayModal` with interactive UPI (`paytm`/`okaxis`), Card, and Net Banking tabs, test credentials helper, and simulation outcomes (Success, Insufficient Funds, Gateway Timeout, User Cancelled).
    - Role-aware `PlansDispatcher.jsx` serving `PublicPlanCatalog` (guests/trainers), `MemberPlanCatalog` (members with category pass awareness and queued renewal CTAs), and `AdminPlanManagement` (administrators).
  - **Milestone 5.6.2 (Member Passes Workspace):**
    - Hook `usePasses.js` managing active, queued, and past subscription records with category-based filtering.
    - Components: `PassSummaryCounters`, `CategoryFilterBar`, `ActivePassCard` (with days remaining badges and category renewal CTAs), `QueuedPassCard` (with scheduled start date and cancellation control), `PastPassesTable`, and `CancelPassConfirmModal` for queued pass cancellations.
    - Wired `MemberPassesPage.jsx` at `/passes` for member access.
  - **Milestone 5.6.3 (Admin Member Directory & Inspection Drawer):**
    - Hook `useMembers.js` managing paginated member listing, status filtering, debounced search, and member inspection details.
    - Components: `MemberSearchBar`, `MemberFilterBar`, `MemberDirectoryTable` with contact details, active passes badges, registration date, and slide-over action buttons.
    - Accessible `MemberDrawer.jsx` slide-over inspection panel presenting member identity, health/emergency details, subscription timeline, and payment history.
    - Wired `MembersManagementPage.jsx` at `/members` for administrator access.
  - **Milestone 5.6.4 (Admin Plan & Category Workspace):**
    - API client `categoryApi.js` and custom hooks `useAdminPlans.js` and `useCategories.js`.
    - Zod schemas `planSchemas.js` and `categorySchemas.js` with price, duration, and status validation.
    - Components: `PlanManagementTable`, `PlanFormModal` (create & edit), `CategoryManagementSection`, `CategoryTable`, and `CategoryFormModal`.
    - Unified workspace in `AdminPlanManagement.jsx` accessible under `/plans` (with tabbed Plan Categories management).
  - **Milestone 5.6.5 (Financials Hub, Refunds & Promotional Discounts):**
    - API clients `refundApi.js` and `discountApi.js` with JSend error normalization.
    - Custom hooks `usePayments.js` (ledger, gross/refund/net metric calculations, search, filters, refund processing) and `useDiscounts.js` (coupon ledger, creation, updates, toggling).
    - Zod schemas `refundSchemas.js` and `discountSchemas.js`.
    - Components: `TransactionFilterBar`, `TransactionLedgerTable` (method badges, refund indicators, issue refund action), `IssueRefundModal` (refundable ceiling calculation, amount and reason validation), `RefundsAuditTable`, `DiscountTable`, and `DiscountFormModal`.
    - Pages: `PaymentsManagementPage.jsx` (`/payments` with metric KPI cards, tabs for Ledger and Refunds Audit, and URL query sync) and `DiscountsManagementPage.jsx` (`/discounts` with coupon ledger, search, status filters, and creation modal).
    - Automated testing: 36 Vitest test suites (108/108 tests passing) alongside verified production bundle compilation (`vite build`).
- [x] **Milestone 5.7: Progressive Web App (PWA) Integration**
  - **Manifest & App Shell Precaching:**
    - Integrated `vite-plugin-pwa` with `registerType: 'prompt'` and Workbox service worker caching strategy.
    - Web app manifest with standalone display mode, background/theme color (`#0F172A`), scope `/`, start URL `/`, and high-resolution icons (192x192, 512x512, and 512x512 maskable).
    - Workbox caching configured for static assets, Google Fonts (`StaleWhileRevalidate` for stylesheets, `CacheFirst` for webfonts), SPA navigation fallback to `/index.html`, and explicit denylist for API routes (`/api/**`).
    - Explicitly prohibited offline queuing or background replay of financial and business mutations (purchases, renewals, check-ins, status toggles).
  - **State Management & Network Monitoring:**
    - Custom hook `useNetworkStatus.js`: advisory connectivity indicator monitoring `online`/`offline` lifecycle events, triggering automatic recovery toast notifications via `ToastContext`.
    - Centralized `PwaProvider` (`PwaContext.jsx`) and `usePwa.js`: manages service worker lifecycle via `virtual:pwa-register/react`, triple-checks standalone installation (`display-mode: standalone`, `navigator.standalone`, and `appinstalled`), detects iOS devices, and controls installation prompts.
  - **User Interface & Layout Integration:**
    - `OfflineBanner.jsx`: sticky status banner warning users when connection is lost, highlighting cached operations and paused mutations.
    - `PwaUpdatePrompt.jsx`: floating card notifying users when an updated service worker is waiting, offering immediate reload ("Update Now") or deferral ("Later").
    - `PwaInstallButton.jsx`: role-aware navigation install CTA integrated into `AdminLayout`, `TrainerLayout`, `MemberLayout`, and `PublicLayout`.
    - `IosInstallModal.jsx`: accessible dialog guiding Safari iOS users through the "Share -> Add to Home Screen" workflow with focus containment and ESC key support.
    - App shell integration in `App.jsx` wrapping routes with `PwaProvider` alongside global toast notifications.
  - **Automated Testing & Build Verification:**
    - 6 dedicated PWA test suites (18 unit tests) covering network status transitions, service worker update triggers, install event captures, modal interactions, and layout integration.
    - Production build verification (`vite build`) producing verified `sw.js` and `manifest.webmanifest`.
- [x] **Milestone 5.8: End-to-End Integration, Polish & UX Hardening**
  - **Route Code-Splitting & Bundle Optimization:**
    - Configured Rollup `manualChunks` in `client/vite.config.js` separating vendor libraries into distinct chunks (`vendor-react`, `vendor-recharts`, `vendor-icons`, `vendor-forms`).
    - Implemented dynamic code-splitting via `React.lazy()` for all top-level application routes in `src/routes/AppRoutes.jsx` and dynamic role-dispatched sub-pages in `src/pages/dashboard/DashboardDispatcher.jsx`, `src/pages/profile/ProfileDispatcher.jsx`, and `src/pages/plans/PlansDispatcher.jsx`.
    - Created branded fallback component `src/components/ui/RouteLoadingSpinner.jsx` with Dark Athletic spinner, gym icon, and accessible status notification.
    - Completely eliminated the monolithic bundle warning (>500kB), reducing the largest chunk to 412 kB (`vendor-recharts`) and keeping initial index shell at ~36 kB.
  - **Member Detail Drawer Visual & UX Polish:**
    - Repositioned `MemberDetailDrawer.jsx` overlay directly below the fixed navigation bar (`fixed top-16 inset-x-0 bottom-0 z-40`), ensuring the top navbar remains untouched, unblurred, and 100% visible (`z-50`).
    - Added smooth CSS slide-in animation from the right side (`@keyframes drawer-slide-right` / `.animate-drawer-slide-right` 300ms ease-out) and backdrop fade-in (`@keyframes fade-in` / `.animate-fade-in` 200ms ease-out) in `src/index.css`.
  - **Two-Tier Resilient React Error Boundaries:**
    - Built accessible `ErrorBoundary.jsx` component supporting both `variant="full"` (root application crash fallback with reload & home recovery controls) and `variant="content"` (in-layout workspace fallback preserving navigation bars and sidebars).
    - Wrapped root router in `src/App.jsx` with full-page error boundary.
    - Wrapped `<main>` outlet areas of `AdminLayout.jsx`, `TrainerLayout.jsx`, and `MemberLayout.jsx` with content error boundaries.
  - **Proactive Offline Mutation Safeguards:**
    - Leveraged `useNetworkStatus()` to prevent critical business mutations while offline.
    - Added disabled states, tooltip warnings, and inline offline alert banners across `CheckoutModal.jsx`, `MockPaymentGatewayModal.jsx`, `IssueRefundModal.jsx`, `DiscountFormModal.jsx`, `PlanFormModal.jsx`, and `MemberStatusToggleModal.jsx`.
  - **End-to-End Multi-Role Journey & Resilience Test Suites:**
    - Created 4 comprehensive Vitest integration test suites:
      - `visitorJourney.test.jsx`: Landing page discovery, plan browsing, category filtering, plan selection navigation, and registration / login form rendering and navigation.
      - `memberJourney.test.jsx`: Dashboard overview, plan catalog browsing, checkout modal opening with pricing quote calculation, promo code application, and passes workspace navigation.
      - `adminJourney.test.jsx`: Member directory search/filter, drawer inspection, member deactivation/reactivation lifecycle, and plan creation.
      - `ErrorBoundary.test.jsx`: Full-page crash handling, layout content crash containment, custom fallback rendering, and recovery click handling.
    - Verified complete Vitest frontend test suite (47 suites, 139 tests passing) and production client bundle compilation (`npm run client:build`). Phase 5 is 100% complete.

### Phase 6: Additional Features [COMPLETED]

- [x] **Milestone 6.1: Trainer-Member Assignment System**
  - **Database Schema & Migrations:**
    - Added `max_clients INT UNSIGNED NOT NULL DEFAULT 10` and `gender ENUM('male', 'female', 'other') DEFAULT 'male'` to `trainer_profiles` table.
    - Created `trainer_requests` table (`id`, `member_id`, `trainer_id`, `status` [PENDING, APPROVED, REJECTED, CANCELLED], `notes`, `rejection_reason`, `reviewed_by`, `reviewed_at`, `created_at`, `updated_at`).
    - Created `trainer_assignments` table (`id`, `member_id`, `trainer_id`, `assigned_by`, `request_id`, `status` [ACTIVE, PAUSED, TERMINATED], `assigned_at`, `paused_at`, `terminated_at`, `termination_reason`, `notes`, `created_at`, `updated_at`).
    - Created idempotent migration runner `server/database/migrate-milestone-6-1.js` compatible with both local MySQL and TiDB Cloud.
    - Updated `server/database/schema.sql` and `server/database/seeds.sql`.
  - **Repositories & Service Layer:**
    - Extended `trainerRepository` with capacity tracking and trainer profile queries.
    - Created `trainerRequestRepository` and `trainerAssignmentRepository` with native SQL queries.
    - Built `trainerAssignmentService` implementing 1:N cardinality (a member has at most 1 ACTIVE or PAUSED coach; trainers manage multiple clients), soft capacity warnings with admin override, and a 10-day grace period engine (`PAUSED` upon pass expiry, automatic reactivation upon pass renewal, termination upon grace expiration).
    - Integrated lifecycle hooks in `paymentService` and `subscriptionService` for pass renewal auto-reactivation.
  - **REST API Endpoints (`/api/coaching`):**
    - `POST /api/coaching/requests` — Member request coach
    - `GET /api/coaching/my-request` — Member fetch active coach request
    - `POST /api/coaching/cancel-request` — Member cancel pending request
    - `GET /api/coaching/my-coach` — Member fetch assigned coach and coaching status
    - `GET /api/coaching/my-clients` — Trainer fetch active client roster and member contacts
    - `GET /api/coaching/admin/requests` — Admin list requests with status filtering
    - `POST /api/coaching/admin/review` — Admin approve or reject request with optional capacity override
    - `POST /api/coaching/admin/assign` — Admin direct trainer assignment
    - `POST /api/coaching/admin/terminate` — Admin terminate coaching assignment
    - `GET /api/coaching/admin/roster` — Admin get coaching roster and trainer capacity distribution
  - **Testing & Verification:**
    - Comprehensive integration test suite in `server/tests/coaching.test.js` (19 integration tests covering all cardinality constraints, review transitions, grace periods, and RBAC authorization).
    - Full backend test suite passing: 11/11 test suites, 161/161 tests passing.
  - **Frontend UI & Integration:**
    - Implemented `client/src/api/coachingApi.js` and `client/src/hooks/useCoaching.js`.
    - Implemented role-aware coaching views:
      - `AdminCoachingPage.jsx`: Requests review (with capacity override modal), assignment roster (with direct assignment and termination modals), and trainer capacity metrics.
      - `TrainerCoachingPage.jsx`: Assigned client cards, pass status indicators, client detail drawer, and quick communication links.
      - `MemberCoachingPage.jsx`: Assigned coach showcase, pass validity alerts, trainer browsing catalog, and coach request workflow.
    - Built `CoachingDispatcher.jsx` routing `/coaching` dynamically based on authenticated role.
    - Updated navigation menus in `AdminLayout.jsx`, `TrainerLayout.jsx`, and `MemberLayout.jsx`.
    - Vitest frontend test suite verified: 47/47 suites, 140/140 tests passing.
    - Verified Vite production build (`npm run build`).

- [x] **Milestone 6.2: Attendance Management** (Administrative check-in desk, soft pass validation, check-out duration tracking, GitHub-style activity heatmap, daily occupancy & trend analytics)
  - **Database & Dual Migration:**
    - Created `attendance_records` table with foreign keys to `users` and `subscriptions`, composite index on `(member_id, check_in_time)`, `(status, check_in_time)`, and `(check_in_time)`.
    - Added idempotent migration runner `server/database/migrate-milestone-6-2.js` applied to both local MySQL and TiDB Cloud Serverless. Schema-only execution is maintained by default; demo attendance insertion is strictly opt-in via `--seed`.
    - Updated `server/database/seeds.sql` with reverse-dependency `TRUNCATE TABLE attendance_records;` under `SET FOREIGN_KEY_CHECKS = 0` to preserve foreign key integrity on reseeding.
    - Seeded realistic demo attendance records across 7 days with active/completed sessions and soft-override trials.
  - **Backend Architecture & Hardening (`/api/attendance`):**
    - Repository (`attendanceRepository.js`): Row-level locking reads (`findOpenSession`), check-in, check-out, duration calculation, and 7-day trend aggregations.
    - Cross-Midnight Session Tracking: Removed calendar-day restrictions (`DATE(check_in_time) = CURDATE()`) on open sessions (`status = 'CHECKED_IN' AND check_out_time IS NULL`) so overnight sessions stay protected against duplicate check-ins and remain visible on the live gym floor.
    - Query Optimization: Optimized `getTodayStats` with range-indexed queries (`check_in_time >= CURDATE() AND check_in_time < CURDATE() + INTERVAL 1 DAY`) alongside open-session detection.
    - Service (`attendanceService.js`): Enforces 1 active open session exclusivity guard (`409 Conflict`), soft pass validation (`PASS_OVERRIDE_REQUIRED`), and duration calculation.
    - Transactional Correction Validation: `updateAttendanceRecord` strictly validates check-out timestamps when transitioning to `CHECKED_OUT` (rejecting missing timestamps with `400 Bad Request`), rejects `CHECKED_IN` transitions when a check-out timestamp is present (preventing reopened sessions from retaining obsolete checkout times and durations), and checks for concurrent open sessions inside the transaction when setting status to `CHECKED_IN` (rejecting with `409 Conflict`).
    - Unified Timestamp & Timezone Basis: Check-in and check-out write paths format timestamps explicitly in Indian Standard Time (`Asia/Kolkata` / `+05:30`) via `formatToMysqlDatetime` and parse database datetime strings with `parseDateAsIST`, eliminating UTC/IST timezone drift and guaranteeing duration calculations remain independent of Node host process timezone. Both stored `check_out_time` and `duration_minutes` share the exact same instant.
    - Endpoints:
      - `POST /api/attendance/check-in` — Admin mark present with soft pass validation
      - `PUT /api/attendance/:id/check-out` — Admin record check-out and compute session duration
      - `PUT /api/attendance/:id` — Admin corrections for timestamps, notes, and status
      - `DELETE /api/attendance/:id` — Admin delete accidental attendance record
      - `GET /api/attendance/admin/overview` — Admin overview: 4 core metrics, 7-day trend, currently in gym, and logs
      - `GET /api/attendance/admin/members/search` — Admin rapid member search with pass badges
      - `GET /api/attendance/my-history` — Member personal attendance records, streak, and 16-week heatmap
      - `GET /api/attendance/clients/:memberId` — Trainer client attendance inspection with configurable `days` parameter
      - `GET /api/attendance/trainer/overview` — Trainer overview: assigned athlete attendance metrics and live status
  - **Testing & Verification:**
    - 22 integration tests in `server/tests/attendance.test.js` (183/183 backend tests passing across all 12 test suites, with server-local timestamp assertions verifying check-out duration calculation within 1-minute delta, default clock fallback on omitted checkout time, and status transition guards).
    - 50 frontend test suites passing (148/148 tests in Vitest).
  - **Frontend UI & Integration:**
    - Admin Workspace (`AdminAttendancePage.jsx` at `/attendance`): 4 core metrics, live floor occupancy table with 1-click check-out, member search check-in desk with soft pass alert dialog, debounced search with query cancellation, full-page error retry state, and daily logs with IST-anchored date filters (`getLocalDateStringIST`).
    - Reactive Hook Filtering (`useAttendance.js`): Tracks primitive filter dependencies (`date`, `startDate`, `endDate`, `search`, `status`, `page`, `limit`) to refetch overview automatically upon filter changes without inline object identity thrashing.
    - Trainer Coaching & Attendance Portal (`TrainerCoachingPage.jsx` at `/coaching`): Merged coaching roster and athlete attendance tracking with live floor presence, visited today badges, capacity progress, accessible modal focus trapping (auto-focus, Tab/Shift+Tab loop including dialog element boundary, ESC and outside-click dismissal, focus restoration on close for both Attendance and Profile openers), and 14-week GitHub-style attendance heatmap without redundant visit tables.
    - Member Dashboard (`MemberDashboard.jsx`): Responsive side-by-side layout pairing active gym pass card (left) with GitHub-style activity heatmap (right) on laptop screens with graceful vertical stacking on mobile.
    - Authentic GitHub Activity Heatmap (`AttendanceHeatmap.jsx`): Fixed 1-day timezone offset bug with local calendar calculations, added month labels row, aligned weekday labels, hid future week slots, pluralized session counts, and integrated clean single-line streak metrics.
    - Race Condition Mitigation: Added request sequence generation guards (`requestSeqRef`, `loadGenRef`, `clientAttendanceGenRef`, `overviewGenRef`) and unmount cancellation in hooks and loaders to eliminate stale async overwrites.
- [x] **Milestone 6.3: Workout Plan Management** (Curated exercise library, multi-day split routine builder, direct trainer assignment with single-active-plan auto-archiving, interactive member session checklist, and coaching integration)
  - **Database Schema & Migrations:**
    - Created `exercises` catalog table (`id`, `name`, `muscle_group` ENUM ['chest','back','legs','shoulders','arms','core','full_body','cardio'], `equipment`, `instructions`, `is_custom`, `created_by`, `created_at`, `updated_at`).
    - Created `workout_plans` table (`id`, `member_id`, `trainer_id`, `title`, `description`, `difficulty` ENUM ['beginner','intermediate','advanced'], `is_active`, `notes`, `created_at`, `updated_at`).
    - Created `workout_plan_days` table (`id`, `plan_id`, `day_number`, `day_name`, `target_focus`, `created_at`, `updated_at`) with `ON DELETE CASCADE`.
    - Created `workout_plan_exercises` table (`id`, `plan_day_id`, `exercise_id`, `order_in_day`, `sets`, `reps`, `rest_seconds`, `notes`, `created_at`, `updated_at`) with `ON DELETE CASCADE`.
    - Created idempotent migration runner `server/database/migrate-milestone-6-3.js` compatible with local MySQL and TiDB Cloud, automatically seeding 28 standard exercise movements across 8 muscle groups.
    - Updated `server/database/schema.sql` and `server/database/seeds.sql` with table definitions and reverse-dependency truncation.
  - **Backend Architecture & Security (`/api/workouts`):**
    - Repository (`workoutRepository.js`): Native hierarchical SQL queries assembling plans with days and exercises, member active plan queries, trainer plans aggregation, transactional archiving, and day/exercise updates.
    - Service (`workoutService.js`): Enforces trainer-athlete assignment verification via `trainer_member_assignments` (trainers can only manage assigned clients), transaction-guarded single active plan exclusivity (creating or updating a plan with `is_active = TRUE` automatically archives previous active plans for that athlete), and split routine validation.
    - Controller (`workoutController.js`) & Routes (`workoutRoutes.js`): Protected by `verifyToken` and `requireRoles('trainer', 'member')` with dedicated endpoints:
      - `GET /api/workouts/exercises` — Exercise catalog discovery with search and muscleGroup filter
      - `POST /api/workouts/exercises` — Trainer create custom exercise
      - `GET /api/workouts/my-plan` — Member active workout routine retrieval
      - `GET /api/workouts/trainer` — Trainer view authored plans
      - `GET /api/workouts/clients/:memberId` — Trainer inspect assigned client's plan
      - `POST /api/workouts` — Trainer create and assign multi-day split routine
      - `PUT /api/workouts/:id` — Trainer update plan details, days, and exercises
      - `DELETE /api/workouts/:id` — Trainer delete authored workout plan
  - **Testing & Verification:**
    - Comprehensive integration test suite in `server/tests/workouts.test.js` (21 tests covering security, role guards, exercise catalog discovery & custom creation, plan creation validation, single active plan auto-archiving, member & trainer plan retrieval, authorization checks, and cascading deletion). All 21 tests passing.
    - Frontend unit tests for workout pages: `MemberWorkoutsPage.test.jsx` (2 tests) and `TrainerWorkoutsPage.test.jsx` (3 tests) passing (5/5 tests).
  - **Frontend UI & Workspaces:**
    - Implemented API client `client/src/api/workoutApi.js` and custom management hook `client/src/hooks/useWorkoutPlan.js`.
    - Multi-Day Split Builder Modal (`WorkoutPlanFormModal.jsx`): Interactive day split tabs, dynamic day adding/removal, exercise dropdown grouped by muscle group, sets/reps/rest inputs, notes, and on-the-fly custom exercise creation modal.
    - Trainer Workspace (`TrainerWorkoutsPage.jsx` at `/workouts`): Authored plans grid, 3 metric summary cards (Total Plans, Active Athletes, Total Exercises), search filter, edit/delete actions, and query param auto-open (`?memberId=X`).
    - Coaching Roster Shortcut: Added 1-click `Workout` action button on athlete cards in `TrainerCoachingPage.jsx` routing directly to `/workouts?memberId=${client.memberId}`.
    - Member Workspace (`MemberWorkoutsPage.jsx` at `/workouts`): Active plan hero card, day split switcher tabs, warmup banner, interactive session checklist with `localStorage` sync, progress bar, completion celebration badge, and empty state with 1-click coach request link.
    - Routing Integration: Lazy-loaded dynamic dispatch in `AppRoutes.jsx` under `ROUTES.WORKOUTS` (`/workouts`) with role-based component rendering for Trainer and Member.
- [x] **Milestone 6.4: Expired Membership Tracking & Automated Notifications**
- [ ] **Milestone 6.5: Advanced Business Reports & Revenue Analytics (Deferred for Future Roadmap)**

### Phase 7: Testing and Optimization [COMPLETED]

- [x] **Test API endpoints:** Verified all REST endpoints across Auth, Users, Plans, Discounts, Subscriptions, Payments, Refunds, Attendance, Coaching, Workouts, and Notifications.
- [x] **Test authorization:** Enforced RBAC matrix (Admin, Trainer, Member, Visitor) across routes with JWT verification and refresh cycle guards.
- [x] **Test database constraints:** Validated foreign key integrity, uniqueness constraints, cascading rules, and check conditions.
- [x] **Test transactions and rollback:** Audited ACID atomic transactions with rollback protection across multi-table writes (subscription checkout + payment recording, workout plan exercise replacement, coaching request approval + athlete assignment).
- [x] **Test edge cases:** Validated grace period sweeps, overlapping date ranges, idempotency keys, and concurrent pass purchases.
- [x] **Analyze queries with EXPLAIN:** Profiled 26 operational database queries using `server/database/explain-audit.js` covering Attendance, Subscriptions, Coaching, Workouts, Notifications, Payments, and Dashboards.
- [x] **Optimize indexes and SQL queries:**
  - Added migration `012_optimize_phase7_indexes.sql` and idempotent runner `server/database/migrate-phase7.js`.
  - Added composite index `idx_payments_status_date (payment_status, payment_date)` to eliminate table scans on revenue aggregations.
  - Added composite index `idx_payments_user_date (user_id, payment_date)` for fast user ledger pagination.
  - Added composite index `idx_tma_trainer_status_created (trainer_id, status, created_at)` for trainer athlete rosters.
  - All 222 backend Jest tests and 65 frontend Vitest tests pass with zero failures. Production build succeeds cleanly.

### Phase 8: Deployment, Visual Overhaul & Documentation [COMPLETED]

- **Phase 8 UI/UX & Typography Standard (`GymForge` Design System):**
  - Reskinned the entire frontend UI to the Noir Iron (`#0B0B0C` / `#141416` / `#1E1E22`) & Cherry Crimson (`#C8102E` / `#E01536`) aesthetic and rebranded user-facing UI surfaces to **GymForge** (preserving backend APIs and DB contracts).
  - `Barlow Condensed` remains active on all `h1`–`h6` and `.font-display` elements at compact `0em` tracking (`tracking-normal`) paired with larger display sizes (`text-6xl sm:text-7xl lg:text-[5.5rem]` landing hero, `text-5xl sm:text-6xl lg:text-7xl` workouts hero), while `Inter` (`font-sans font-semibold tracking-normal`) is used for body copy and card/empty-state titles, reserving `tracking-wider` (`0.08em`) solely for small uppercase eyebrows and badges.
  - **Container Width Standard (`max-w-[1440px]`):** Floating navbars (`w-[92%] max-w-[1440px]`), public landing/catalog sections & footer (`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8`), member `<main>` & member pages (`w-full max-w-[1440px] mx-auto`), and admin/trainer workspace views (`w-full max-w-[1440px] mx-auto` without duplicate nested horizontal padding inside layout `<main>`) standardize on `1440px`, keeping focused exceptions for `ProfilePage` (`max-w-4xl`) and auth/404 modals (`max-w-md`).
  - **Toast Notification System (`ToastContext.jsx`):** Uses `#141416/95` obsidian glass cards (`border border-[#27272A] border-l-2`), anchored `bottom-6 right-6` on `md+` and `top-16 inset-x-4` on mobile (`< 768px`) to clear both navbars, capped at 3 visible notifications with `10px` spacing, hover-paused timers + `2px` progress bars, `w-8 h-8 bg-[#1E1E22]` Lucide icon badges (`CheckCircle2` Emerald, `XCircle` `#E11D48` / `#C8102E` accent, `AlertTriangle`/`WifiOff` Amber, `Activity` Steel Silver), and authoritative GymForge operational copy.

- [x] **Production Cloud Deployment & Live Endpoints:**
  - Frontend: Deployed on Vercel at `https://gympilot-zeta.vercel.app` (auto-deploying from `main`, SPA rewrites in `vercel.json`).
  - Backend: Deployed on Render at `https://gympilot-3gjw.onrender.com` (Express REST API with trust proxy, CORS credentials, and Swagger docs at `/api/docs`).
  - Database: Deployed on TiDB Cloud (Serverless MySQL 8 with TLS encryption and IST timezone `+05:30`).
  - Keep-Alive Monitoring: Configured on `cron-job.org` with expression `*/14 5-17 * * *` UTC (10:30 AM – 10:30 PM IST) pinging `/health` to eliminate free-tier container cold starts during active testing.
- [x] **Production Database Seeding:** Executed `init.js` and `seed.js` against TiDB Cloud with realistic demo accounts (password: `Password@123`).
- [x] **Environment Configuration:** Configured production environment variables across Vercel and Render (Dual JWT access/refresh secrets, cookie secret, CORS origin, IST timezone, TiDB TLS).
- [x] **Comprehensive Documentation:** Created dedicated [Production Deployment Guide (docs/deployment.md)](docs/deployment.md) and updated [README.md](README.md) with architecture diagrams, demo accounts, and live service links.

---

## 11. Development Guidelines for the AI Agent

These instructions are especially important.

1. Read this document before starting any implementation.
2. Do not implement the entire application in one step.
3. Work phase by phase and step by step.
4. Before implementing a module, explain the proposed approach and relevant design decisions.
5. Do not create database tables without first understanding their relationships.
6. Prefer native SQL queries over ORM abstractions.
7. Explain important SQL queries and why they are written that way.
8. Prioritize database integrity and business logic.
9. Do not introduce additional libraries without a valid reason.
10. Do not modify unrelated modules when implementing a feature.
11. Maintain consistency with the established architecture.
12. If an architectural decision needs to change, explain the reason before making the change.
13. Keep documentation updated as the project evolves.
14. Do not assume a feature is complete until it has been implemented and tested.

### Implementation workflow

For every major feature:

1. Understand the requirement.
2. Identify affected database entities.
3. Explain the database relationships.
4. Design the required SQL queries.
5. Implement repository operations.
6. Implement service-layer business logic.
7. Implement controllers, routes and validation.
8. Test the backend.
9. Integrate the frontend.
10. Verify the complete workflow.

The agent should not skip database design and jump directly into API implementation.

---

## 12. Project Success Criteria

GymPilot has satisfied all criteria determined at project inception:

- [x] **All three user roles work correctly** (Admin, Trainer, Member) with secure RBAC and role-tailored workspaces.
- [x] **Core gym management workflows are functional** (plans, category isolation, multi-pass checkout, queued renewals, attendance checking, coaching allocations, workout planning, and automated expiration notifications).
- [x] **Relational database relationships are correctly implemented** across 19 normalized MySQL tables with strict foreign keys, cascading rules, and check constraints.
- [x] **Native SQL queries using mysql2** without ORM overhead, with explicit parameter binding protecting against SQL injection.
- [x] **Transactions preserve data consistency** with ACID write boundaries, pessimistic concurrency row locking (`FOR UPDATE`), and automatic rollback guards on failure.
- [x] **Authentication and authorization work correctly** using stateless access JWTs, rotating HTTP-only refresh tokens, SHA-256 hash revocation, and bcryptjs password security.
- [x] **Frontend and backend are fully integrated** with a Vite + React 18 PWA communicating over Axios with single-flight mutex token restoration.
- [x] **Comprehensive automated testing** with 222 backend Jest tests (14/14 suites passing) and 65 frontend Vitest tests (26/26 files passing).
- [x] **The application is deployed** on production cloud infrastructure (Vercel frontend, Render backend, TiDB Cloud MySQL database).
- [x] **GitHub documentation clearly explains** architecture, layered patterns, ERD data dictionary, deployment guide, and local startup steps.

**Primary objective:** Build a practical, maintainable gym management application while developing strong hands-on knowledge of MySQL, SQL querying, relational database design, and backend engineering.
