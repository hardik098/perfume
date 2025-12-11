# Project Rules & Development Guidelines

## Overview
This project is a perfume e-commerce website built with Next.js and Payload CMS. The design and functionality should closely follow the **Bellavita Organic website** (https://bellavitaorganic.com/) as the primary reference for UI/UX patterns, component design, and user experience.

## Design Reference
- **Primary Reference**: [Bellavita Organic](https://bellavitaorganic.com/)
- **Design Consistency**: All UI components, layouts, and user interactions should match the Bellavita website
- **Visual Elements**: Colors, typography, spacing, and component styling should align with Bellavita's design system
- **User Experience**: Navigation, product pages, cart functionality, and checkout flow should mirror Bellavita's UX patterns

## Technology Stack
- **Framework**: Next.js 14+ with App Router
- **CMS**: Payload CMS
- **Styling**: Tailwind CSS
- **Package Manager**: pnpm (mandatory)
- **TypeScript**: Strict typing required
- **UI Components**: Custom components with Lucide React icons

## Code Quality Rules

### Package Management
- **Always use pnpm** - Do not use npm or yarn
- Use pnpm workspaces for monorepo management
- Keep pnpm-lock.yaml up to date and committed
- Use pnpm scripts for build, test, and development tasks

### Type Safety & Code Quality
- **NEVER use `any` type** - Always use proper TypeScript types
- Use strict typing for all function parameters and return values
- Define proper interfaces for all data structures
- Use type guards and proper type assertions when necessary
- Avoid `@ts-ignore` and `@ts-nocheck` - fix the underlying issues instead

### Company & Branding Rules
- **DO NOT mention "Belavita" company name** anywhere in the codebase
- Use generic terms like "company", "brand", or "business" instead
- Remove any hardcoded company references from comments, strings, or documentation
- Use placeholder names like "Your Company" or "Brand Name" in UI text

### Code Standards
- Use meaningful variable and function names
- Follow camelCase for variables and functions
- Use PascalCase for components and classes
- Add proper JSDoc comments for complex functions
- Keep functions small and focused (single responsibility)
- Use proper error handling with try-catch blocks
- Avoid console.log in production code - use proper logging

### React/Next.js Best Practices
- Use proper React hooks (useState, useEffect, useCallback, useMemo)
- Avoid unnecessary re-renders by using proper dependencies
- Use proper TypeScript types for props and state
- Implement proper error boundaries
- Use proper loading states and error handling
- Follow Next.js best practices for routing and data fetching

### Performance & Optimization
- Use React.memo for expensive components
- Implement proper code splitting
- Optimize images and assets
- Use proper caching strategies
- Avoid memory leaks in useEffect cleanup

### Security & Best Practices
- Sanitize all user inputs
- Use proper authentication and authorization
- Implement proper CORS policies
- Use environment variables for sensitive data
- Follow OWASP security guidelines

### Testing & Quality Assurance
- Write unit tests for utility functions
- Implement integration tests for critical flows
- Use proper test coverage metrics
- Follow TDD principles where applicable
- Use proper mocking strategies

### Documentation & Comments
- Write clear, concise comments for complex logic
- Document all public APIs and interfaces
- Keep README files updated
- Use proper commit messages following conventional commits
- Document environment variables and setup instructions

## Bellavita Design Implementation Rules

### Product Pages
- **Layout**: Follow Bellavita's product page layout exactly
- **Product Gallery**: Implement zoom functionality and thumbnail navigation
- **Product Details**: Include badges, ratings, pricing, and trust indicators
- **Trust Badges**: Display icons for "LONG LASTING", "INDIA CERTIFIED", etc.
- **Exclusive Offers**: Prominent red banners with pricing
- **FAQ Section**: Accordion-style with "Q." prefix
- **Related Products**: Horizontal scrollable carousel with badges

### Homepage
- **Hero Section**: Large product showcase with call-to-action
- **Product Grids**: Bestsellers, new arrivals, categories
- **Trust Indicators**: Company certifications and guarantees
- **Promotional Banners**: Exclusive offers and deals

### Navigation & UX
- **Header**: Search functionality, cart icon, user account
- **Footer**: Comprehensive links and company information
- **Mobile**: Responsive design matching Bellavita's mobile experience
- **Loading States**: Smooth transitions and loading indicators

### Content Management
- **Dynamic Content**: All text, images, and settings manageable through CMS
- **Product Data**: Rich product information with variants, reviews, FAQs
- **Global Settings**: Site-wide configurations for trust badges, offers
- **SEO**: Proper meta tags, structured data, and optimization

## File Organization
```
src/
├── app/                    # Next.js app router pages
├── components/             # Reusable UI components
│   ├── product/           # Product-specific components
│   ├── Cart/             # Shopping cart components
│   └── ui/               # Base UI components
├── collections/          # Payload CMS collections
├── blocks/               # Payload CMS blocks
├── utilities/            # Helper functions
└── types/               # TypeScript type definitions
```

## Development Workflow
1. **Reference Bellavita**: Always check the Bellavita website for design patterns
2. **Component Design**: Create components that match Bellavita's visual style
3. **Responsive Testing**: Ensure mobile and desktop compatibility
4. **CMS Integration**: Make content manageable through Payload CMS
5. **Performance**: Optimize for fast loading and smooth interactions
6. **Testing**: Verify functionality across different devices and browsers

## Quality Assurance
- **Design Review**: Compare with Bellavita website for consistency
- **Code Review**: Follow established coding standards
- **Performance**: Monitor Core Web Vitals and loading times
- **Accessibility**: Ensure WCAG compliance
- **Cross-browser**: Test on major browsers and devices

## Deployment
- **Environment Variables**: Secure configuration management
- **Build Process**: Automated builds with pnpm
- **Error Monitoring**: Proper error tracking and logging
- **Performance Monitoring**: Track user experience metrics

## Maintenance
- **Regular Updates**: Keep dependencies current
- **Security Patches**: Apply security updates promptly
- **Content Updates**: Regular CMS content management
- **Performance Monitoring**: Continuous optimization

---

**Remember**: The Bellavita Organic website (https://bellavitaorganic.com/) is the primary reference for all design decisions, user experience patterns, and component implementations. Always refer to it when implementing new features or making design changes.
