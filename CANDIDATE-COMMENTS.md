# Candidate Comments

## Approach & Architecture

### State Management

Redux Toolkit used for global state:

- Already configured in project
- Excellent TypeScript integration
- Scales well for extensions (filters, search, etc.)
- Supports memoized selectors for performance

### Component Architecture

**Smart components** (Redux-connected):

- `TransactionsTable` - Fetches data, manages display
- `AddRecordForm` - Handles submission, validation

**Presentational components** (props-driven):

- `RecordRow` - Pure display, memoized with React.memo
- `Pagination` - Reusable UI component
- `Currency` - Format helper

### API Layer

Dedicated `src/api/transactionsApi.ts` service:

- Centralizes all fetch calls
- Type-safe request/response handling
- Consistent error transformation
- Easy to swap MirageJS for real API

---

## Technical Decisions

### 1. **Native Date Formatting**

Zero dependencies, perfect browser support, smaller bundle size.

### 2. **Client-Side Pagination**

Memoized selector slices data in Redux:
 ~70 items is negligible, instant page switching, MirageJS doesn't support server pagination.

### 3. **Smart Page Navigation**

Automatically navigates to page containing newly added transaction: Better UX - users always see their new transaction.

### 4. **CSS-Based Animations**

GPU-accelerated 60fps, no JS animation libraries.

### 5. **Custom Form Validation - Progressive Enhancement**

No Formik/React Hook Form. Simple inline validation with progressive error display.
Better UX than showing "required" errors when tabbing through empty form. 

### 6. **Centralized Constants**

Created `src/config/constants.ts` for shared configuration. Single source of truth, easy maintenance, type-safe with `as const`.

### 7. **Auto-Generated Transaction Date**

Date field is disabled and auto-populated with current date (`Date.now()`):

- Simplifies implementation - no date picker validation or timezone handling required
- Ensures data integrity - prevents invalid/future dates or timezone mismatches
- Reflects actual use case - records when transaction was entered into the system, not when it occurred

Trade-off accepted: Cannot backdate transactions. If needed, could add "Edit" feature with date picker later.

---

## Features Implemented

### Feature 1: Display Transactions

- GET `/api/transactions` on mount
- Sorted newest first (memoized selector)
- Date: `YYYY-MM-DD HH:mm` format
- Negative amounts: red `#d32f2f`, font-weight 600
- Memo column: shows "—" for empty values
- States: loading, error, empty

### Feature 2: Add Transaction

- Moved component to dedicated folder which made more sense.
- Form: Payee (required), Amount (required), Memo (optional)
- Validation: inline errors on blur and submit
- Amount to cents: `Math.round(Number(amount) * 100)`
- POST to `/api/transactions`
- On success: form clears, row highlighted 1s with `#f7ffe8`, navigates to correct page
- On loading: button label to "Adding..." and inputs disabled

### Feature 3: Auto-Refresh

- Custom hook `useTransactionPolling(5000)`
- Polls every 5 seconds via `setInterval`
- Small spinner in Date header and table stays interactive
- Preserves current page during refresh
- Cleanup `clearInterval` on unmount

### Feature 4: Pagination

- 10 items per page (configurable via `pageSize`)
- Previous / Next buttons with disabled states
- Pagination info "Page X of Y (Z total)"
- Smart navigation: jumps to page with new transaction
- Auto-hide when ≤10 total items
- Memoized `selectPaginationInfo` calculates metadata

## Tests

### Unit Tests

- `src/utils/dateFormat.spec.ts`
- `src/store/slices/transactionsSlice.spec.ts`

### Integration Tests

- `src/components/dedicated/AddRecordForm/AddRecordForm.test.tsx`

---

## Known Limitations

### By Design

- **Client-side pagination:** Not scalable beyond ~1,000 items (sufficient for current scope)
- **Polling always active:** Could optimize with Page Visibility API to pause when tab inactive
- **In-memory data:** MirageJS doesn't persist (resets on page refresh)

### Project-Specific

- **No ESLint config:** Pre-existing project issue (not blocking)
- **Single package manager enforced:** Now standardized on pnpm (was npm/yarn/pnpm mix)

---

## Potential Enhancements

### Functionality

- Search/filter by payee, memo, or date range
- Multi-column sorting
- Edit/delete transactions
- CSV export
- Transaction categories/tags
- Bulk operations

### UX

- Optimistic updates (UI before API)
- Toast notifications
- Keyboard shortcuts (Ctrl+N, Ctrl+F)
- Undo/redo
- Dark mode
- Mobile optimization

### Technical

- Error boundary component
- Optimistic update middleware
- Service worker (offline mode)
- Performance monitoring (bundle size, render metrics)
- Storybook for component docs
- Accessibility audit (ARIA, keyboard nav)

## Highlights

**What went well:**

- Redux Toolkit simplified async state management
- Memoized selectors prevented performance issues
- Smart page navigation enhances UX
- Instructions and pre-existing code saved implementation time
