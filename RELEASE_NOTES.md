# 0.1.0

## Formatter

- Formats JSON and accepts single-quoted strings, ASCII identifier keys and
  trailing commas.
- Preserves numeric tokens as written, including values beyond IEEE-754 precision.
- Rejects comments, expressions and duplicate keys.
- Duplicate-key errors now point to the start of the repeated key.
- Control-character errors now point to the offending character.

## Dependencies

SVGO uses css-select 7 to bring in patched domutils. Recheck the override when updating SVGO.

## Site

- English and French pages for comparison, CSV conversion, JSON/YAML conversion,
  minification and visualization.
- Skip link, labelled navigation, current-page indication and language switching.

## Notes

- Error positions are 1-based UTF-16 code units, so most emoji count as two. Errors detected at EOF use input.length + 1.
- Nesting is limited to 100 levels.
- `treeSafe` is false when a number's spelling would change after JavaScript
  conversion. This includes harmless changes such as `1.0` to `1`.
