---
trigger: always_on
---

---
alwaysApply: true
---

# Project Code Quality Rules

## Package Management
- **Always use pnpm** - Do not use npm or yarn
- Use pnpm workspaces for monorepo management
- Keep pnpm-lock.yaml up to date and committed
- Use pnpm scripts for build, test, and development tasks

## Type Safety & Code Quality
- **NEVER use `any` type** - Always use proper TypeScript types
- Use strict typing for all function parameters and return values
- Define proper interfaces for all data structures
- Use type guards and proper type assertions when necessary
- Avoid `@ts-ignore` and `@ts-nocheck` - fix the underlying issues instead

## Company & Branding Rules
- **DO NOT mention "Belavita" company name** anywhere in the codebase
- Use generic terms like "company", "brand", or "business" instead
- Remove any hardcoded company references from comments, strings, or documentation
- Use placeholder names like "Your Company" or "Brand Name" in UI text

## Code Standards
- Use meaningful variable and function names
- Follow camelCase for variables and functions
- Use PascalCase for components and classes
- Add proper JSDoc comments for complex functions
- Keep functions small and focused (single responsibility)
- Use proper error handling with try-catch blocks
- Avoid console.log in production code - use proper logging

## React/Next.js Best Practices
- Use proper React hooks (useState, useEffect, useCallback, useMemo)
- Avoid unnecessary re-renders by using proper dependencies
- Use proper TypeScript types for props and state
- Implement proper error boundaries
- Use proper loading states and error handling
- Follow Next.js best practices for routing and data fetching

## Performance & Optimization
- Use React.memo for expensive components
- Implement proper code splitting
- Optimize images and assets
- Use proper caching strategies
- Avoid memory leaks in useEffect cleanup

## Security & Best Practices
- Sanitize all user inputs
- Use proper authentication and authorization
- Implement proper CORS policies
- Use environment variables for sensitive data
- Follow OWASP security guidelines

## Testing & Quality Assurance
- Write unit tests for utility functions
- Implement integration tests for critical flows
- Use proper test coverage metrics
- Follow TDD principles where applicable
- Use proper mocking strategies

## Documentation & Comments
- Write clear, concise comments for complex logic
- Document all public APIs and interfaces
- Keep README files updated
- Use proper commit messages following conventional commits
- Document environment variables and setup instructions
