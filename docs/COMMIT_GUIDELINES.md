# Commit Guidelines

## Overview
This project follows conventional commit standards to maintain a clean and organized git history. All commits should be descriptive and follow the format outlined below.

## Commit Message Format
```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

## Types
- **feat**: A new feature
- **fix**: A bug fix
- **docs**: Documentation only changes
- **style**: Changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc)
- **refactor**: A code change that neither fixes a bug nor adds a feature
- **perf**: A code change that improves performance
- **test**: Adding missing tests or correcting existing tests
- **chore**: Changes to the build process or auxiliary tools and libraries
- **ui**: UI/UX improvements and design changes
- **cms**: Changes related to Payload CMS configuration or content management

## Scopes
- **product**: Product-related features and components
- **cart**: Shopping cart functionality
- **cms**: Content management system
- **ui**: User interface components
- **api**: API endpoints and data fetching
- **auth**: Authentication and user management
- **seo**: Search engine optimization
- **responsive**: Mobile and responsive design
- **performance**: Performance optimizations

## Examples

### Good Commit Messages
```
feat(product): add dynamic gift box options to product details
fix(cart): resolve quantity selector not updating cart total
ui(product): enhance product gallery with zoom functionality
docs(cms): update product collection schema documentation
refactor(product): optimize perfume notes component rendering
```

### Bad Commit Messages
```
fix stuff
update
changes
work in progress
```

## Development Reference
When implementing new features or UI components, refer to the **Bellavita Organic website** (https://bellavitaorganic.com/) as the design and functionality reference. This ensures consistency with the established design patterns and user experience.

## Commit Best Practices
1. **Write clear, descriptive commit messages**
2. **Use present tense** ("add feature" not "added feature")
3. **Keep the first line under 50 characters**
4. **Use the body to explain what and why, not how**
5. **Reference issues and pull requests when applicable**
6. **Test your changes before committing**
7. **Use conventional commit format for automated changelog generation**

## Branch Naming
- `feature/product-gallery-enhancement`
- `fix/cart-quantity-bug`
- `ui/bellavita-design-implementation`
- `docs/commit-guidelines`

## Pull Request Guidelines
- Reference the Bellavita website for design consistency
- Include screenshots for UI changes
- Test all functionality before submitting
- Follow the established code quality rules
- Ensure responsive design across all devices
