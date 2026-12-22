# Contributing

Bug reports and focused pull requests are welcome.

## Setup

Use the Node.js version range in `package.json`.

```sh
npm ci --ignore-scripts
npm test
npm run build
npm audit
```

## Pull requests

- Keep each change small and explain its user-visible effect.
- Add a regression test for parser or converter changes.
- Never evaluate user input as code.
- Preserve numeric tokens exactly, including those outside IEEE-754 precision.
- Update English and French text together.
- Check keyboard navigation, visible focus and page headings.
- Commit `package-lock.json` when dependencies change, and explain new dependencies.
- Use synthetic data only. Never submit credentials, personal information or
  customer data in code, tests, issues or screenshots.

Submit only original MIT-compatible code and technical examples. See LICENSE-SCOPE.md. Keep hosted artwork and editorial content out of public changes.

Report security issues privately as described in SECURITY.md.
