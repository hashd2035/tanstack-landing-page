# tanstack-landing-page Architecture Document

**Author:** James
**Date:** 2025-10-23
**Project Level:** 3 (Brownfield)
**Architecture Version:** 1.0

---

## Executive Summary

This document outlines the architectural decisions for the Vibecoding Platform, a content management system with dynamic directories, built on a TanStack Start foundation with Supabase integration. The architecture prioritizes rapid content iteration through YAML-driven configuration, extensible directory systems, and comprehensive user engagement features.

## Project Initialization

The project is built on an existing TanStack Start starter template with the following established decisions:
- Framework: TanStack Start 1.132.0
- UI: Tailwind CSS 4.0.6 + Radix UI + Shadcn UI patterns
- Database: PostgreSQL with Drizzle ORM 0.39.0
- State Management: TanStack Query 5.66.5 + TanStack Store 0.7.0
- API Layer: tRPC 11.4.3 for type-safe APIs
- Validation: Zod 4.1.11 for runtime type checking

## Decision Summary Table

| Category | Decision | Version | Affects Epics | Rationale |
|----------|----------|---------|----------------|-----------|
| Database | PostgreSQL + Supabase (Hybrid) | Supabase Latest | All | Keep Drizzle for schema, add Supabase for auth/real-time |
| Config | File-based YAML | - | 1,4 | Simple, git-friendly, hot-reload in dev |
| Directories | Hybrid Template + Component | - | 3 | Most flexible, configurable + customizable |
| Content | File System + DB Metadata | - | 1 | Git-friendly, easy editing, DB for dynamic features |
| Search | PostgreSQL Full-Text Search | 15+ | 1,3 | Cost-effective, no additional infrastructure |
| Storage | Supabase Storage | Latest | 2,4 | Integrated with auth, built-in CDN |
| Analytics | Google Analytics 4 | GA4 | 4 | Industry standard, advertiser-friendly |
| A/B Testing | Server-side | - | 1,4 | No flicker, SEO friendly |
| Real-time | Supabase Realtime | Latest | 2 | Already integrated, simple implementation |

## Complete Project Structure

```
tanstack-landing-page/
├── public/                     # Static assets
│   ├── favicon.ico
│   └── logo.svg
├── src/
│   ├── components/            # Reusable UI components
│   │   ├── ui/               # Base UI components (shadcn)
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   └── ...
│   │   ├── layout/           # Layout components
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── Navigation.tsx
│   │   ├── articles/         # Article-related components
│   │   │   ├── ArticleCard.tsx
│   │   │   ├── ArticleView.tsx
│   │   │   └── ArticleSearch.tsx
│   │   ├── directories/      # Directory system components
│   │   │   ├── DirectoryRenderer.tsx
│   │   │   ├── MCPServerCard.tsx
│   │   │   ├── ClaudeSkillCard.tsx
│   │   │   └── DirectoryFilters.tsx
│   │   ├── auth/             # Authentication components
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   └── Profile.tsx
│   │   └── common/           # Shared components
│   │       ├── Loading.tsx
│   │       ├── ErrorBoundary.tsx
│   │       └── SEO.tsx
│   ├── config/               # Configuration files
│   │   ├── layout.yaml       # Landing page sections
│   │   ├── navigation.yaml   # Menu structure
│   │   ├── content.yaml      # Featured content & A/B tests
│   │   └── directories/      # Directory type configs
│   │       ├── mcp-servers.yaml
│   │       └── claude-skills.yaml
│   ├── content/              # Markdown content
│   │   └── articles/
│   │       └── 2024/
│   │           ├── getting-started.md
│   │           └── ...
│   ├── db/                   # Database schema and migrations
│   │   ├── schema.ts         # Drizzle schema
│   │   ├── migrations/       # Database migrations
│   │   └── seed.ts           # Seed data
│   ├── integrations/         # External service integrations
│   │   ├── supabase/         # Supabase client
│   │   │   ├── client.ts
│   │   │   ├── auth.ts
│   │   │   └── realtime.ts
│   │   ├── analytics/        # Google Analytics
│   │   │   └── ga.ts
│   │   └── search/           # Search functionality
│   │       └── fts.ts
│   ├── lib/                  # Utility libraries
│   │   ├── utils.ts
│   │   ├── yaml-config.ts    # YAML config loader
│   │   ├── markdown.ts       # Markdown processing
│   │   └── ab-test.ts        # A/B testing logic
│   ├── hooks/                # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useSearch.ts
│   │   └── useABTest.ts
│   ├── routes/               # TanStack Router routes
│   │   ├── __root.tsx        # Root layout
│   │   ├── index.tsx         # Landing page
│   │   ├── articles/
│   │   │   ├── index.tsx     # Article listing
│   │   │   └── [slug].tsx    # Individual article
│   │   ├── directories/
│   │   │   ├── index.tsx     # Directory listing
│   │   │   ├── mcp/
│   │   │   └── claude-skills/
│   │   ├── auth/
│   │   │   ├── login.tsx
│   │   │   └── register.tsx
│   │   └── api/              # API routes (tRPC)
│   │       └── trpc.$.tsx
│   └── styles/               # Global styles
│       └── globals.css
├── config/                   # Build and deploy config
│   ├── drizzle.config.ts
│   ├── biome.json
│   └── tailwind.config.js
├── docs/                     # Documentation
│   ├── PRD.md
│   ├── epics.md
│   └── architecture.md
└── drizzle/                  # Generated Drizzle files
```

## Epic to Architecture Mapping

### Epic 1: Foundation & Content Management
- **Location**: `src/components/articles/`, `src/lib/yaml-config.ts`, `src/lib/markdown.ts`
- **Key Components**: ArticleCard, ArticleView, ArticleSearch, ConfigLoader
- **Data Flow**: File system → Markdown parser → Database metadata → UI components

### Epic 2: User System & Engagement
- **Location**: `src/components/auth/`, `src/integrations/supabase/auth.ts`
- **Key Components**: Login, Register, Profile, Favorites, Comments
- **Data Flow**: Supabase Auth → RLS policies → Real-time subscriptions

### Epic 3: Dynamic Directory System
- **Location**: `src/components/directories/`, `src/config/directories/`
- **Key Components**: DirectoryRenderer, MCPServerCard, ClaudeSkillCard
- **Data Flow**: YAML config → External APIs → Template renderer → UI

### Epic 4: Analytics & Optimization
- **Location**: `src/integrations/analytics/`, `src/lib/ab-test.ts`
- **Key Components**: GA4 integration, A/B testing manager
- **Data Flow**: User interactions → GA4 events → A/B test tracking

## Technology Stack Details

### Frontend
- **Framework**: TanStack Start 1.132.0 (SSR with file-based routing)
- **UI Library**: Tailwind CSS 4.0.6 + Radix UI components
- **State Management**: TanStack Query 5.66.5 + TanStack Store 0.7.0
- **Form Handling**: TanStack Form 1.0.0
- **Validation**: Zod 4.1.11

### Backend
- **Database**: PostgreSQL (hosted by Supabase)
- **ORM**: Drizzle 0.39.0 (for core schema)
- **API Layer**: tRPC 11.4.3 (type-safe APIs)
- **Authentication**: Supabase Auth (JWT + RLS)
- **Real-time**: Supabase Realtime (WebSocket)

### Infrastructure
- **Hosting**: Cloudflare Pages (from TanStack starter)
- **Database**: Supabase (PostgreSQL hosting)
- **File Storage**: Supabase Storage
- **Analytics**: Google Analytics 4
- **Monitoring**: Sentry (already integrated)

## Integration Points

### Component Communication
- **Props**: Parent to child data flow
- **Context**: Authentication state, theme
- **State Management**: TanStack Query for server state, TanStack Store for client state
- **Events**: Custom events for cross-component communication

### API Boundaries
- **tRPC Procedures**: All API interactions through `src/routes/api/trpc.$.tsx`
- **Supabase Client**: Direct use for auth and real-time features
- **External APIs**: GitHub for MCP data, future integrations via utility functions

### Service Interactions
- **Database**: Drizzle for core operations, Supabase for auth/real-time
- **File Storage**: Supabase Storage with RLS policies
- **Analytics**: GA4 for tracking, custom events for A/B tests

## Novel Pattern Designs

### YAML-Driven Dynamic Content System

**Purpose**: Enable rapid content iteration and A/B testing without deployments

**Components**:
1. **ConfigLoader** (`src/lib/yaml-config.ts`)
   - Loads YAML configurations with Zod validation
   - Hot-reloads in development
   - Caches in production

2. **ABTestManager** (`src/lib/ab-test.ts`)
   - Assigns users to test groups consistently
   - Stores assignments in cookies
   - Tracks impressions and conversions

3. **ContentRenderer** (various components)
   - Renders appropriate variant based on test group
   - Falls back to control if test not active

**Implementation**:
```yaml
# config/content.yaml
content:
  landing:
    hero:
      test_id: "hero-variant-2024"
      variants:
        - id: "control"
          title: "Welcome to Vibecoding"
          weight: 50
        - id: "variant-a"
          title: "Transform Your Development"
          weight: 50
```

### Extensible Directory Template System

**Purpose**: Support any type of structured data without code changes

**Components**:
1. **DirectoryConfigLoader** (`src/lib/directory-config.ts`)
   - Loads directory definitions from YAML
   - Validates configurations
   - Provides type safety

2. **DataFetchManager** (`src/lib/data-fetch.ts`)
   - Fetches data from various sources (GitHub, APIs)
   - Transforms to standard format
   - Caches responses

3. **TemplateRenderer** (`src/components/directories/DirectoryRenderer.tsx`)
   - Renders based on configuration
   - Supports custom components
   - Handles filtering and sorting

**Implementation**:
```yaml
# config/directories/mcp-servers.yaml
directory:
  name: "MCP Servers"
  data_source:
    type: "github"
    query: "topic:model-context-protocol"
  display:
    card:
      component: "MCPServerCard"
      fields:
        title: "{{name}}"
        description: "{{description}}"
```

## Implementation Patterns

### Naming Patterns
- **Database Tables**: `snake_case` (e.g., `user_profiles`, `article_metadata`)
- **API Endpoints**: `camelCase` (e.g., `getArticles`, `createComment`)
- **Components**: `PascalCase` (e.g., `ArticleCard`, `UserProfile`)
- **Files**: `kebab-case` (e.g., `article-card.tsx`)

### Structure Patterns
- **Tests**: Co-located with source (`*.test.ts`)
- **Components**: Organized by feature in `src/components/{feature}/`
- **Routes**: File-based following TanStack conventions

### Format Patterns
- **API Responses**: tRPC handles formatting, errors use `{ error: { code, message } }`
- **Dates**: ISO strings in UTC from API, converted to user timezone in UI
- **Database**: UUID strings for IDs, UTC timestamps

### Communication Patterns
- **Props**: TypeScript interfaces, optional props with `?` suffix
- **State**: TanStack Query for server state, TanStack Store for client state
- **Events**: Custom events in `kebab-case` (e.g., `article-viewed`)

### Lifecycle Patterns
- **Loading**: TanStack Query handles automatically, skeleton components for UI
- **Errors**: Try/catch with structured logging, toast notifications for users
- **Data Flow**: Unidirectional (props down, events up)

### Location Patterns
- **API Routes**: `/api/trpc/` with feature namespaces
- **Storage**: Supabase buckets (`public/`, `avatars/`, `uploads/`)
- **Config**: `src/config/` for YAML files

### Consistency Patterns
- **Dates**: UTC in database, user timezone in UI
- **Errors**: User-friendly messages with error codes
- **Logging**: Structured with context (userId, route, action)

## Data Architecture

### Core Tables
```sql
-- Users (synced from Supabase Auth)
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY,
  email TEXT NOT NULL,
  username TEXT UNIQUE,
  bio TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Articles
CREATE TABLE articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  file_path TEXT NOT NULL,
  author_id UUID REFERENCES user_profiles(id),
  published BOOLEAN DEFAULT false,
  featured BOOLEAN DEFAULT false,
  reading_time INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Article Tags
CREATE TABLE article_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  UNIQUE(article_id, tag)
);

-- Favorites/Playlists
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL, -- 'article', 'mcp_server', 'claude_skill'
  item_id TEXT NOT NULL,
  playlist_id UUID REFERENCES playlists(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Playlists
CREATE TABLE playlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Comments
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Directory Items (generic for all directory types)
CREATE TABLE directory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  directory_type TEXT NOT NULL, -- 'mcp_server', 'claude_skill'
  external_id TEXT NOT NULL, -- GitHub repo ID, etc.
  name TEXT NOT NULL,
  description TEXT,
  metadata JSONB, -- Flexible storage for different types
  last_synced TIMESTAMP DEFAULT NOW()
);

-- Analytics Events
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id),
  event_type TEXT NOT NULL,
  event_data JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Search Implementation
```sql
-- Add search vectors
ALTER TABLE articles ADD COLUMN search_vector tsvector;
CREATE INDEX articles_search_idx ON articles USING GIN(search_vector);

-- Update trigger
CREATE OR REPLACE FUNCTION update_article_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := to_tsvector('english', 
    COALESCE(NEW.title, '') || ' ' || 
    COALESCE(NEW.excerpt, '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_articles_search_vector
  BEFORE INSERT OR UPDATE ON articles
  FOR EACH ROW EXECUTE FUNCTION update_article_search_vector();
```

## API Contracts

### Authentication
```typescript
// Login
interface LoginInput {
  email: string;
  password: string;
}

interface LoginOutput {
  user: UserProfile;
  session: Session;
}

// Register
interface RegisterInput {
  email: string;
  password: string;
  username?: string;
}
```

### Articles
```typescript
// Get Articles
interface GetArticlesInput {
  page?: number;
  limit?: number;
  tag?: string;
  search?: string;
}

interface GetArticlesOutput {
  articles: Article[];
  total: number;
  page: number;
  totalPages: number;
}

// Get Article
interface GetArticleInput {
  slug: string;
}

interface GetArticleOutput {
  article: Article;
  related: Article[];
}
```

### Directories
```typescript
// Get Directory Items
interface GetDirectoryItemsInput {
  type: 'mcp_server' | 'claude_skill';
  filters?: Record<string, any>;
  sort?: string;
  page?: number;
}

interface GetDirectoryItemsOutput {
  items: DirectoryItem[];
  total: number;
  filters: FilterOption[];
}
```

## Security Architecture

### Authentication & Authorization
- **Supabase Auth**: JWT-based authentication with secure httpOnly cookies
- **Row Level Security**: Policies enforce data access rules
- **Session Management**: Automatic token refresh, secure storage

### Data Protection
- **Encryption**: TLS 1.3 for all data in transit
- **PII Handling**: Minimal collection, explicit consent
- **GDPR Compliance**: Right to deletion, data export

### API Security
- **Input Validation**: Zod schemas for all inputs
- **Rate Limiting**: Implement at edge (Cloudflare)
- **CORS**: Configured for specific origins

## Performance Considerations

### Core Web Vitals
- **LCP < 2.5s**: SSR + TanStack Start optimization
- **FID < 100ms**: Minimal JavaScript, efficient event handlers
- **CLS < 0.1**: Stable layout with dimension attributes

### Caching Strategy
- **Browser Cache**: Static assets with long cache headers
- **CDN**: Cloudflare for global distribution
- **Database Cache**: Query result caching with TanStack Query

### Optimization Techniques
- **Code Splitting**: Route-based and component-based
- **Image Optimization**: Next-gen formats, responsive images
- **Bundle Analysis**: Regular monitoring with bundle analyzer

## Deployment Architecture

### Production Environment
- **Frontend**: Cloudflare Pages (edge deployment)
- **Database**: Supabase (managed PostgreSQL)
- **File Storage**: Supabase Storage with CDN
- **Analytics**: Google Analytics 4
- **Monitoring**: Sentry for error tracking

### CI/CD Pipeline
1. **Push to main** → Run tests
2. **Build application** → Optimize bundles
3. **Deploy to Cloudflare** → Automatic rollout
4. **Run smoke tests** → Verify deployment

### Environment Variables
```typescript
// Required
DATABASE_URL=postgresql://...
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
NEXT_PUBLIC_GA_ID=...

// Optional
SENTRY_DSN=...
LOG_LEVEL=info
```

## Development Environment

### Prerequisites
- Node.js 18+
- PostgreSQL 15+ (local or Supabase)
- pnpm (recommended)

### Setup Commands
```bash
# Clone and install
git clone <repo>
cd tanstack-landing-page
pnpm install

# Database setup
pnpm db:push
pnpm db:seed

# Development server
pnpm dev
```

### Development Tools
- **Biome**: Linting and formatting
- **Vitest**: Unit testing
- **Storybook**: Component development
- **TanStack Devtools**: Debugging state and router

## Architecture Decision Records

### ADR-001: Hybrid Supabase Integration
**Date**: 2025-10-23
**Status**: Accepted
**Context**: Need authentication and real-time features while keeping existing Drizzle setup
**Decision**: Use Supabase for auth/real-time, keep Drizzle for core schema
**Consequences**: Additional complexity but provides best of both worlds

### ADR-002: File-based YAML Configuration
**Date**: 2025-10-23
**Status**: Accepted
**Context**: Requirement for rapid content iteration without deployments
**Decision**: Store configurations in YAML files with runtime parsing
**Consequences**: Simple implementation, git-friendly, can evolve to database later

### ADR-003: Google Analytics for Advertiser Metrics
**Date**: 2025-10-23
**Status**: Accepted
**Context**: Analytics need to be presented to potential advertisers
**Decision**: Use Google Analytics 4 for industry-standard metrics
**Consequences**: Requires cookie consent, but provides reputable analytics

### ADR-004: Server-side A/B Testing
**Date**: 2025-10-23
**Status**: Accepted
**Context**: Need A/B testing without content flicker
**Decision**: Implement server-side variant assignment in middleware
**Consequences**: More complex implementation but better UX and SEO

---

## Next Steps

1. **Immediate Actions**:
   - Set up Supabase project and configure auth
   - Create initial database schema with Drizzle
   - Implement YAML configuration loader

2. **First Implementation Story**:
   - Project infrastructure setup with Supabase integration
   - Basic routing and layout components
   - YAML configuration system foundation

3. **Architecture Evolution**:
   - Monitor performance and analytics
   - Collect user feedback on directory system
   - Evaluate need for additional search capabilities

This architecture provides a solid foundation for the Vibecoding Platform while maintaining flexibility for future growth and changes.