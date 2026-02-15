# Contributing to EduFlow

First off, thank you for considering contributing to EduFlow! It's people like you that make EduFlow such a great tool.

## Code of Conduct

This project and everyone participating in it is governed by a code of mutual respect and professionalism. By participating, you are expected to uphold this code.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When you create a bug report, include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples to demonstrate the steps**
- **Describe the behavior you observed and what behavior you expected**
- **Include screenshots if relevant**
- **Include your environment details** (OS, Browser, Node version, etc.)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

- **Use a clear and descriptive title**
- **Provide a detailed description of the suggested enhancement**
- **Explain why this enhancement would be useful**
- **List any alternative solutions or features you've considered**

### Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Make your changes** following the coding standards below
3. **Test your changes** thoroughly
4. **Update documentation** if you're changing functionality
5. **Write clear commit messages**
6. **Submit a pull request** with a comprehensive description

## Development Setup

1. Fork and clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and configure
4. Set up the database: `npm run db:migrate:node`
5. Run the development server: `npm run dev`

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Define proper types and interfaces
- Avoid using `any` type when possible
- Use meaningful variable and function names

### Code Style

- Follow the existing code style
- Use 2 spaces for indentation
- Use semicolons
- Use single quotes for strings
- Keep functions small and focused
- Add comments for complex logic

### Component Structure

```typescript
// 1. Imports
import { useState } from 'react'
import { Component } from '@/components/ui/component'

// 2. Types
interface MyComponentProps {
  title: string
}

// 3. Component
export function MyComponent({ title }: MyComponentProps) {
  // 4. Hooks
  const [state, setState] = useState(false)
  
  // 5. Handlers
  const handleClick = () => {
    setState(true)
  }
  
  // 6. Render
  return (
    <div>
      <h1>{title}</h1>
    </div>
  )
}
```

### Server Actions

- Keep server actions in the `src/actions` directory
- Use `'use server'` directive
- Handle errors gracefully
- Return consistent response types

### Database

- Use Prisma for all database operations
- Create migrations for schema changes
- Never modify the database directly in production
- Test migrations locally before deploying

## Commit Messages

Write clear and meaningful commit messages:

```
feat: Add attendance export feature
fix: Resolve issue with fee calculation
docs: Update setup instructions
refactor: Simplify lead conversion logic
test: Add tests for payment processing
```

Prefix types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

## Testing

- Test your changes manually before submitting
- Ensure all existing features still work
- Test across different user roles (Admin, Counselor, Faculty, Fee/Marketing)
- Test database operations carefully

## Documentation

- Update the README.md if you change functionality
- Document new environment variables in .env.example
- Add JSDoc comments for complex functions
- Update type definitions as needed

## Questions?

Feel free to open an issue for any questions or clarifications needed.

Thank you for your contributions! 🎉
