# Structured Data Tools

A static, bilingual Astro site with tools for JSON, XML, YAML and CSV.
CSV is an input format only and converts to JSON or XML.

The home and tools pages both mount `ToolsHub` with `client:load`, so the
tools require JavaScript in the browser.

The theme is dark by default. The header button switches to light and saves the
choice in the browser. Trees render large collections 100 entries at a time.

## Commands

Use Node 26.13.1 as in CI.

```sh
npm ci --ignore-scripts            # install locked dependencies
npm test          # run tests
npm run build     # write the static site to dist/
npm audit         # check dependencies for known advisories
npm run preview   # serve the built site locally
```

## Hosting

Run the build, then serve the contents of `dist/` from the domain root.
Hosting under a subpath requires configuring Astro's `base` option and
checking internal links.

## Privacy

The site includes no analytics and no contact form. The browser can store theme and format preferences locally.

## Dependency override

The project overrides `css-select` to version 7 for `svgo` 4.1.0. Treat this
as a compatibility risk because a clean install or audit does not prove that SVG
optimization works. After any change to either package:

1. Run `npm ls css-select svgo` and confirm the resolved versions.
2. Run `npm ci`, `npm test` and `npm run build`.
3. Optimize SVGs containing `<style>` blocks with class, ID, attribute and
   descendant selectors, then compare the rendering before and after.
4. Preview the site and check its icons and images.

Remove the override once `svgo` supports a suitable version directly.

## Distribution and license

This source is available under the MIT License. See `LICENSE`.
Keep `"private": true` in `package.json` to prevent accidental publication
to npm.

## Editions

Build this neutral checkout for reuse. It contains only the tool routes in English and French. The separate hosted edition retains its own identity, content, policy and contact pages. Keep those files, settings and Git history separate. Enable private vulnerability reporting before opening the repository to contributions.

See [license scope](LICENSE-SCOPE.md), [dependency notices](public/THIRD-PARTY-NOTICES.md) and [release notes](RELEASE_NOTES.md).
