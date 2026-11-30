# PharmExcel Global Admin Dashboard

## 📋 Overview

The **PharmExcel Global Admin Dashboard** is a Vue.js 3 administrative interface for managing institution subscriptions, billing, refunds, and dashboard analytics. The admin dashboard connects to the **PharmExcel Global API** (`pharmacy_api`) as its backend and provides institution administrators with tools to oversee their institution's configuration, financial operations, and compliance.

Built with **Vue 3**, **Pinia** state management, **Vite**, and **Axios** for HTTP requests. Uses a composable/store pattern for clean separation of concerns.

---

## 🔧 API Configuration

### Base URL
- **Debug**: `http://localhost:3000/api/v1` (via `VITE_API_URL` env var)
- **Production**: `https://api.pharmexcel.global/api/v1`

### Authentication
- Bearer token from `localStorage` (`access_token`)
- Axios interceptor auto-injects `Authorization: Bearer <token>` on every request
- 401 Unauthorized → removes token and redirects to `/login`
- Credentials sent with `withCredentials: true` (where applicable)

### Key Patterns
- **Correlation IDs**: Each request gets `X-Correlation-ID` and `X-Request-ID` headers for distributed tracing
- **Error Handling**: 401 triggers automatic logout; API errors caught with meaningful messages
- **Response Format**: `{ data: T, success: boolean, message?: string }` (ApiResponse pattern)

---

## 📦 API Client (`src/services/api.js`)

The `api` instance uses **Axios** and provides methods for all HTTP operations:

- `api.get(url, {params?})` - GET request
- `api.post(url, data, {params?})` - POST request
- `api.put(url, data)` - PUT request
- `api.delete(url)` - DELETE request

**Automatic headers**:
- `Authorization: Bearer <token>` from `localStorage.getItem('access_token')`
- `X-Correlation-ID` and `X-Request-ID` (unique per request for tracing)

**Error handling**: 401 Unauthorized removes token from localStorage and redirects to `/login`.

**Interceptors**:
- Request: Adds auth token and correlation IDs
- Response: Handles 401 by clearing credentials and redirecting to login

**Exported instance**: `api` - used across all stores and components.

---

## 🏗️ State Management (`src/stores/`)

The application uses **Pinia** stores for global state management. Three main stores orchestrate all admin functionality:

### 1. `useAuthStore` - Authentication State

Manages authentication state across the entire admin dashboard.

**Key Properties**:
- `user` - Current user object (from API `/auth/profile`)
- `token` - JWT access token from `localStorage`
- `isAuthenticated` - Computed: `!!token.value && !!user.value`
- `isLoading` - Loading state for auth operations
- `error` - Error message from failed operations

**Key Methods**:
- `login(credentials)` - `/auth/login` with `{email, password}` body
- `logout()` - `/auth/logout` (calls backend, clears localStorage)
- `fetchProfile()` - `/auth/profile` (fetches user data, updates store)
- `clearError()` - Resets error state

**Usage**: `src/composables/useAuth.js` provides `user`, `token`, `isAuthenticated`, `login`, `logout`, `fetchProfile` to any component via Vue composable.

---

### 2. `useSubscriptionStore` - Subscriptions & Billing

Comprehensive subscription and billing management for institution administrators.

**Key State Properties**:
- `plans` - List of available subscription plans
- `currentSubscription` - Currently active subscription
- `subscriptions` - All institution subscriptions
- `invoices` - All invoices for the institution
- `payments` - All payments recorded
- `refundRequests` - All refund requests
- `refundPolicy` - Current refund policy version
- `institution` - Current institution data
- `dashboard` - Institution dashboard statistics
- `isLoading` - Global loading state
- `error` - Global error state

**Derived Computed Properties**:
- `isSubscribed` - Whether current subscription is active
- `daysRemaining` - Days on current subscription
- `paymentPercentage` - Payment completion percentage
- `seatsAvailable` - Available seats count
- `seatsOccupied` - Occupied seats count

**Key Methods**:
| Method | Endpoint | Description |
|---|---|---|
| `fetchPlans()` | `GET /subscriptions/plans` | List all subscription plans |
| `fetchInstitutionDashboard(institutionId)` | `GET /institutions/{institutionId}/dashboard` | Get institution dashboard data |
| `calculateSubscription(planId, userCount)` | `POST /subscriptions/calculate` | Calculate subscription cost with VAT |
| `createSubscription(data)` | `POST /subscriptions` | Create new subscription (`{planId, userCount, institutionId}` body) |
| `activateSubscription(subscriptionId)` | `POST /subscriptions/{subscriptionId}/activate` | Activate a subscription |
| `fetchInvoices(institutionId?)` | `GET /billing/invoices` | List invoices (optional `institutionId` param) |
| `generateInvoice(data)` | `POST /billing/invoices` | Generate new invoice (`{institutionId, planId, userCount}` body) |
| `recordPayment(data)` | `POST /billing/payments` | Record payment (`{institutionId, planId, userCount, amount}` body) |
| `getPartialPaymentInfo(invoiceId)` | `GET /billing/payments/partial-info/{invoiceId}` | Get partial payment info |
| `verifyPayment(paymentId, data)` | `PUT /billing/payments/{paymentId}/verify` | Verify/reject payment (`{status, verificationNotes?}` body) |
| `fetchRefundPolicy()` | `GET /refunds/policy` | Get refund policy document |
| `createRefundRequest(data)` | `POST /refunds` | Create refund request (`{institutionId, invoiceId, amountRequested, reason}` body) |
| `reviewRefundRequest(refundId, data)` | `PUT /refunds/{refundId}/review` | Review refund (`{status, reviewNotes?}` body) |
| `fetchRefundRequests(institutionId?)` | `GET /refunds` | List refund requests (optional `institutionId` param) |

**Usage**: `src/stores/subscription.js` - provides comprehensive subscription/billing state management for the SubscriptionAdmin page and related components.

---

### 3. `useDashboardStore` - Dashboard Statistics

Provides institution-wide statistics and metrics.

**Key State Properties**:
- `stats` - Object with `totalTenants`, `totalUsers`, `activeUsers`, `pendingVerifications`
- `isLoading` - Loading state for stats fetch
- `error` - Error state

**Key Methods**:
- `fetchStats()` - `GET /dashboard/stats` (fetches institution statistics)

**Usage**: `src/stores/dashboard.js` - provides quick access to institution metrics displayed in the dashboard header.

---

## 📄 Key Views & Pages

### `src/pages/SubscriptionAdmin.vue` - Institution Subscription Management

Main admin page for managing institution subscriptions and billing.

**Features**:
- View institution dashboard (users, subscription status, financial summary)
- Fetch and select subscription plans
- Create subscriptions (minimum 40 users required to access system)
- Calculate total cost with VAT (18% rate)
- Manage user count (1-500 users, increment/decrement controls)
- Generate invoices for the subscription
- Record payments against invoices
- View refund policy and create refund requests
- Review existing refund requests
- **API Calls Used** (from `useSubscriptionStore`):
  - `fetchInstitutionDashboard()` → `/institutions/{id}/dashboard`
  - `fetchPlans()` → `/subscriptions/plans`
  - `calculateSubscription()` → `/subscriptions/calculate`
  - `createSubscription()` → `/subscriptions`
  - `generateInvoice()` → `/billing/invoices`
  - `recordPayment()` → `/billing/payments`
  - `fetchRefundPolicy()` → `/refunds/policy`
  - `fetchRefundRequests()` → `/refunds`

**UI Elements**:
- Plan cards with pricing breakdown
- User count stepper (1-500, min 40 required)
- VAT calculation display
- Invoice generation button
- Payment recording form
- Refund policy accordion
- Refund requests list with review interface

### `src/pages/FormularyBuilder.vue` - Hospital Formulary Builder

Allows administrators to build and manage hospital formularies.

**Features**:
- Search and select medications from the national drug registry
- Classify drugs as Formulary/Restricted/Non-Formulary
- Attach clinical protocol rules (e.g., "If Vancomycin added, require Trough Serum Lab Value within 48 hours")
- Manage shortage & recall status (Active, National Shortage, Class I Recall)
- Display national drug registry table with generic/brand names and formulary status
- **API Calls Used**:
  - Market status toggles → `/drug-catalog/packaging/{id}/market-status` (Active/Shortage/Recall)
  - National drug registry search (implicit in UI interactions)

### `src/pages/PrivacyPolicy.vue` - Privacy Policy Page

Simple page displaying the institution's privacy policy documentation.

### `src/composables/useAuth.js` - Authentication Composable

Vue composable for easy auth state access in any component:

```ts
// Usage in any <script setup>
import { useAuth } from '@/composables/useAuth';

const { user, token, isAuthenticated, login, logout, fetchProfile, clearError } = useAuth();

// Computed properties
const isLoggedIn = computed(() => isAuthenticated.value);

// Methods
await login({ email, password });
await logout();
await fetchProfile();
// Access token via: token.value
// User data via: user.value
```

---

## 🔌 Real-time Features (WebSocket)

The admin dashboard supports WebSocket real-time features via `socket.io-client`:

### Connection
```ts
// Get singleton socket instance
const socket = getSocket();

// Configuration
// URL: http://localhost:3000 (debug) or https://api.pharmexcel.global (production)
// Auth: Bearer token from localStorage
// Transports: ['polling', 'websocket'] (auto-select)
```

### Available Events
| Event | Description | Usage |
|---|---|---|
| `join_tenant` | Join tenant room (`{tenantId}`) | Connect to institution's WebSocket room |
| `leave_tenant` | Leave tenant room (`{tenantId}`) | Disconnect from institution's WebSocket room |

**Usage Pattern**:
```ts
// Subscribe to events
onSocketEvent('join_tenant', (data) => { /* ... */ });
onSocketEvent('leave_tenant', (data) => { /* ... */ });

// Emit events
joinTenantRoom(tenantId);
leaveTenantRoom(tenantId);
```

**Configuration** (`src/services/socket.js`):
- Singleton pattern: `getSocket()` returns the Socket.IO instance
- Token auto-injected from `localStorage`
- Device ID sent with connection
- Transports auto-select between polling and websocket

---

## 🛠️ Project Structure

```
pharmacy_admin/
├── src/
│   ├── main.js          # Entry point, Vue app initialization
│   ├── App.vue          # Root component with Navbar
│   ├── router/          # Vue Router configuration
│   ├── stores/          # Pinia stores (auth, subscription, dashboard)
│   ├── services/        # Axios API client
│   ├── composables/     # Vue composables (useAuth)
│   ├── components/      # Reusable UI components (Navbar, PlanCard, InvoiceItem)
│   ├── pages/           # Page components (SubscriptionAdmin, FormularyBuilder, PrivacyPolicy)
│   ├── views/           # View components (layout wrappers)
│   ├── styles/          # Global styles and Tailwind configuration
│   ├── types/           # TypeScript type definitions (if applicable)
│   └── api/             # API service definitions (optional)
├── vite.config.js       # Vite build configuration
├── tailwind.config.js   # Tailwind CSS configuration
├── package.json         # Dependencies (vue, pinia, axios, etc.)
└── index.html           # HTML template
```

### Key Components
- **Navbar**: Top navigation bar with user menu, authentication state
- **PlanCard**: Reusable card component displaying subscription plan details (price, users, features)
- **InvoiceItem**: Reusable component displaying invoice/payment information
- **Sidebar**: Navigation sidebar for the admin dashboard

### Key Views (Layouts)
- **Default Layout**: Standard page layout with sidebar and content area
- **Authentication Layout**: Login/registration page layout
- **Empty State**: Page with no content message

---

## 📦 Dependencies

Key dependencies from `package.json`:

| Dependency | Version | Purpose |
|---|---|---|
| `vue@^3.4.0` | Vue 3 framework | Reactive UI framework |
| `pinia@^2.1.0` | State management | Global state store (alternative to Vuex) |
| `axios@^1.6.0` | HTTP client | API requests with interceptors |
| `socket.io-client@^4.7.2` | WebSocket client | Real-time features |
| `vue-router@^4.2.0` | Client-side routing | Page navigation |
| `tailwindcss@^3.4.0` | CSS framework | Utility-first styling |
| `@vitejs/plugin-react@^4.2.0` | Vite plugin | Vue React integration (or Vue equivalent) |

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Environment setup
cp .env.example .env
# Required environment variable:
# VITE_API_URL=http://localhost:3000/api/v1 (or production URL)

# Development mode
npm run dev
# App runs at http://localhost:5173 (Vite default)

# Build for production
npm run build
# Output to dist/

# Preview production build
npm run preview
# Preview at http://localhost:4173
```

---

## 🔧 Development Notes

### 1. API Configuration
`VITE_API_URL` environment variable controls the backend base URL. Defaults to `http://localhost:3000/api/v1` for development. Update to `https://api.pharmexcel.global/api/v1` for production.

### 2. Authentication
- Token stored in `localStorage['access_token']`
- Axios interceptor automatically adds `Authorization: Bearer <token>` header
- 401 Unauthorized clears token and redirects to `/login`
- Login sends credentials to `/auth/login` endpoint
- `fetchProfile()` auto-calls on app start if user is authenticated

### 3. State Management (Pinia)
- Three stores manage all global state: `useAuthStore`, `useSubscriptionStore`, `useDashboardStore`
- Stores persist across component re-renders and page navigations
- Get stores via `useAuthStore()` (Pinia composable pattern)
- Dispatch actions: `store.dispatch('fetchPlans')`
- Read state: `store.state.plans`, `store.getters.isSubscribed`

### 4. Correlation IDs
Each request gets `X-Correlation-ID` and `X-Request-ID` headers for distributed tracing. Useful for debugging across backend/frontend/admin.

### 5. Error Handling
- All API errors caught with meaningful error messages
- 401 triggers logout and redirect to `/login`
- Errors stored in store state for component display via `error` property
- Validation errors displayed inline in forms

### 6. WebSocket Connection
- `getSocket()` returns singleton Socket.IO instance
- Token and auth handled automatically from localStorage
- `join_tenant` and `leave_tenant` events available
- `onSocketEvent()`/`offSocketEvent()` for event listening
- Connection established on store initialization

### 7. Routing
- Vue Router for navigation between pages (SubscriptionAdmin, FormularyBuilder, PrivacyPolicy)
- Routes protected by authentication guards
- Named routes for programmatic navigation
- Scroll restoration on route changes

### 8. Styling
- Tailwind CSS for utility-first styling
- Component styles scoped where applicable
- Custom CSS variables for theming
- Responsive design mobile-first

### 9. Build
- `npm run dev` - Vite dev server with HMR (hot module replacement)
- `npm run build` - Production build (output to `dist/`, minified)
- `npm run preview` - Preview production build at `http://localhost:4173`

### 10. API Compatibility
- Designed to work with `pharmacy_api` v1 backend (NestJS)
- All endpoints match the NestJS API specification
- Request/response formats consistent with API specification
- Error handling consistent with API conventions

---

## 🧪 Testing

```bash
# Run tests (if configured)
npm run test

# Run lint
npm run lint
```

Testing may include:
- Unit tests for Pinia stores
- Component unit tests
- E2E tests for critical workflows (subscription creation, payment recording)
- Visual regression tests (if configured)

---

## 📦 Deployment

The admin dashboard is designed to be deployed alongside or separately from the `pharmacy_api` backend. Ensure:

1. **Production API URL**: Set `VITE_API_URL` to `https://api.pharmexcel.global/api/v1`
2. **WebSocket URL**: Configure production WSS URL (or use same domain as API with `/ws` path)
3. **CORS**: Ensure backend allows admin dashboard origin (typically `http://localhost:5173` in dev, production domain in prod)
4. **SSL**: Production uses valid SSL certificates
5. **Environment**: Different `.env` files for development/staging/production with appropriate API URLs
6. **Build optimization**: Production build minifies and optimizes all assets

---

## 📋 API Endpoint Summary (High-Level)

### Authentication (`/auth`)
- `/auth/login` - POST (authenticate with email/password)
- `/auth/logout` - POST (logout and clear tokens)
- `/auth/profile` - GET (get current user profile)

### Subscriptions & Billing (`/subscriptions`, `/billing`, `/refunds`)
- `/subscriptions/plans` - GET (list plans)
- `/subscriptions/calculate` - POST (calculate cost with VAT)
- `/subscriptions` - POST (create subscription)
- `/subscriptions/{id}/activate` - POST (activate subscription)
- `/institutions/{id}/dashboard` - GET (institution dashboard data)
- `/billing/invoices` - GET/POST (list/invoices)
- `/billing/payments` - POST (record payment)
- `/billing/payments/partial-info/{id}` - GET (partial payment info)
- `/billing/payments/{id}/verify` - PUT (verify/reject payment)
- `/refunds/policy` - GET (refund policy document)
- `/refunds` - GET/POST (list/create refund requests)
- `/refunds/{id}/review` - PUT (review refund request)

### Institutions (`/institutions`)
- `/institutions/{id}/dashboard` - GET (dashboard statistics)

### Dashboard (`/dashboard`)
- `/dashboard/stats` - GET (institution statistics)

---

*Documentation generated from code analysis of pharmacy_api backend API surface and pharmacy_admin implementation.*

**Admin Dashboard Version**: 1.0.0

**Backend API Version**: v1 (NestJS NestJS)