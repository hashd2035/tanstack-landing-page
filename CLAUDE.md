# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Tech Stack

This is a **TanStack Start** application using the full TanStack ecosystem:

- **TanStack Start/Router**: File-based routing with SSR/SSG capabilities
- **TanStack Query**: Server state management and data fetching
- **TanStack Form**: Type-safe form handling
- **TanStack Store**: Client-side state management
- **TanStack Table**: Data tables with sorting/filtering
- **React 19**: Latest React with modern patterns
- **TypeScript**: Strict mode enabled
- **Tailwind CSS v4**: Utility-first styling
- **Shadcn UI**: Component library built on Radix UI
- **tRPC**: Type-safe API layer with SuperJSON transformer
- **Drizzle ORM**: PostgreSQL database with type-safe queries
- **Vite**: Build tool and dev server
- **Vitest**: Unit testing framework
- **Biome**: Fast linting and formatting
- **Sentry**: Error tracking and instrumentation
- **Storybook**: Component development and documentation

## Development Commands

```bash
# Development
pnpm dev              # Start dev server on port 3000
pnpm build            # Build for production
pnpm serve            # Preview production build

# Testing
pnpm test             # Run Vitest tests

# Code Quality
pnpm lint             # Lint code with Biome
pnpm format           # Format code with Biome
pnpm check            # Run both lint and format checks

# Database (Drizzle)
pnpm db:generate      # Generate migrations from schema
pnpm db:migrate       # Run migrations
pnpm db:push          # Push schema directly to database
pnpm db:pull          # Pull schema from database
pnpm db:studio        # Open Drizzle Studio (database GUI)

# Storybook
pnpm storybook        # Run Storybook dev server on port 6006
pnpm build-storybook  # Build Storybook for production

# Adding UI Components
pnpx shadcn@latest add <component-name>  # Add Shadcn components
```

## Project Architecture

### File-Based Routing

Routes are defined in `src/routes/` using TanStack Router's file-based system:
- `__root.tsx`: Root layout with global providers and devtools
- `index.tsx`: Home page
- `demo/*`: Demo pages showcasing various features
- Route files are automatically compiled into `src/routeTree.gen.ts` (do not edit manually)

### Router Configuration

The router is created in `src/router.tsx` with:
- **SSR/Query Integration**: Uses `setupRouterSsrQueryIntegration` to coordinate server-side rendering with TanStack Query
- **Context**: Provides `queryClient` and `trpc` throughout the app
- **Preloading**: Default "intent" preloading for faster navigation
- **TanStack Query Provider**: Wraps entire app for data fetching

### State Management Architecture

**Multiple state solutions coexist for different use cases:**

1. **TanStack Query** (`src/integrations/tanstack-query/`):
   - Server state management
   - Caching, background updates, optimistic updates
   - Root provider in `root-provider.tsx`
   - Devtools plugin for debugging

2. **TanStack Store** (`src/lib/demo-store.ts`):
   - Client-side reactive state
   - Derived state with `Derived` class
   - Store devtools integration

3. **TanStack Form** (`src/hooks/demo.form*.ts`):
   - Form state and validation
   - Field-level validation with error handling
   - Context-based form sharing

### API Layer

**tRPC Integration** (`src/integrations/trpc/`):
- Type-safe end-to-end APIs using tRPC
- Router defined in `router.ts` with procedure records
- SuperJSON transformer for complex types (dates, Maps, Sets, etc.)
- Client hooks in `react.ts` using `@trpc/tanstack-react-query`
- API endpoint at `src/routes/api.trpc.$.tsx`

### Database Layer

**Drizzle ORM** (`src/db/`):
- Schema defined in `schema.ts`
- Database client in `index.ts` using node-postgres pool
- Configuration in `drizzle.config.ts`
- Requires `DATABASE_URL` environment variable

### Environment Variables

**T3 Env** (`src/env.ts`):
- Type-safe environment variables using `@t3-oss/env-core`
- Server vars: No prefix required
- Client vars: Must be prefixed with `VITE_`
- Import from `@/env` for type-safe access
- Runtime validation with Zod schemas

### Component Organization

```
src/components/
├── ui/              # Shadcn components (button, input, select, etc.)
├── storybook/       # Storybook-ready components with stories
├── demo.*           # Demo-specific components (safe to delete)
└── Header.tsx       # Global header component
```

### Path Aliases

Use `@/` prefix for imports from `src/`:
```typescript
import { env } from '@/env'
import { Button } from '@/components/ui/button'
import { db } from '@/db'
```

### Styling System

- **Tailwind CSS v4**: Modern utility-first CSS with Vite plugin
- **CSS Variables**: Theme customization in `src/styles.css`
- **Class Utilities**: `cn()` helper from `src/lib/utils.ts` (clsx + tailwind-merge)
- **CVA**: Class Variance Authority for component variants
- **Animations**: tw-animate-css for animation utilities

### Error Tracking

**Sentry Integration**:
- Automatic error collection configured in `src/router.tsx`
- Server function instrumentation: Wrap operations with `Sentry.startSpan()`
- Environment variables needed:
  - `VITE_SENTRY_ORG`
  - `VITE_SENTRY_PROJECT`
  - `SENTRY_AUTH_TOKEN`

### Devtools

Multiple devtools are available in the root layout via `@tanstack/react-devtools`:
- TanStack Router Devtools
- TanStack Query Devtools
- TanStack Store Devtools
- All accessible via bottom-right panel in dev mode

## Important Patterns

### Server Functions (TanStack Start)

Use `createServerFn()` for server-only code:
- Runs only on the server, never bundled to client
- Can access databases, file systems, environment variables
- Instrument with Sentry spans for monitoring

### SSR/CSR Modes

Routes support multiple rendering modes:
- **Full SSR**: Server-side rendering with hydration
- **SPA Mode**: Client-side only rendering
- **Data-only SSR**: Server renders data, client renders UI
- See `src/routes/demo/start.ssr.*` for examples

### Form Handling

TanStack Form provides:
- Field-level validation with `validator` prop
- Form state management via `useForm()`
- Context sharing between form components
- See `src/routes/demo/form.*.tsx` for patterns

### Data Loading

Two approaches available:
1. **Router Loaders**: Pre-fetch data before route renders
2. **TanStack Query**: Fetch data in components with caching

Both can be combined using `setupRouterSsrQueryIntegration`.

## Demo Files

Files prefixed with `demo` or in `src/routes/demo/` are examples and can be safely deleted when building your application. They demonstrate:
- TanStack Start SSR modes
- tRPC integration
- Drizzle database usage
- TanStack Query patterns
- TanStack Form usage
- TanStack Table implementation
- TanStack Store state management
- Strapi CMS integration
- Sentry testing

## External Integrations

### Strapi CMS (Optional)

If using Strapi:
1. Create Strapi instance: `pnpx create-strapi@latest my-strapi-project`
2. Set `VITE_STRAPI_URL` in `.env.local` (e.g., `http://localhost:1337/api`)
3. Strapi client available in `src/lib/strapiClient.ts`

### Database Setup

Requires PostgreSQL:
1. Set `DATABASE_URL` in `.env.local`
2. Define schema in `src/db/schema.ts`
3. Generate migrations: `pnpm db:generate`
4. Apply migrations: `pnpm db:migrate` or `pnpm db:push`

## Type Safety

- **Strict TypeScript**: All strict flags enabled
- **Path aliases**: `@/*` resolves to `src/*`
- **No unused variables**: Enforced by TypeScript and Biome
- **Router types**: Auto-generated in `routeTree.gen.ts`
- **tRPC types**: End-to-end type safety from server to client
- **Form types**: Type-safe form validation with Zod
- **Environment types**: T3 Env ensures type-safe env variable access