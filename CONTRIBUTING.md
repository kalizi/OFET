# Contributing to OFET

Thanks for contributing to OFET.

## Development Setup

1. Install dependencies:

```bash
npm install
```

2. Start the app:

```bash
npm run start
```

3. Run checks before opening a PR:

```bash
npm run lint
npm test -- --runInBand
```

## Branching and PRs

1. Fork the repository
2. Create a branch from `main`
3. Keep commits focused and atomic
4. Open a pull request using the PR template

## Code Guidelines

- Prefer small, focused changes
- Keep UI behavior consistent across `app/`, `components/`, and `lib/`
- Add or update tests when changing logic
- Ensure accessibility labels for interactive UI elements

## Reporting Issues

Use the issue templates:

- Bug report
- Feature request

Include clear reproduction steps and expected vs actual behavior.

## Questions

For maintainers contact, refer to `CODE_OF_CONDUCT.md`.
