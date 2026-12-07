# Design Token Change Report

Baseline: `design-tokens/generated/baseline.json`

| Metric | Count |
|---|---|
| Baseline tokens | 2763 |
| Current tokens | 2775 |
| Unchanged | 2763 |
| 🚨 Removed (breaking) | **0** |
| ⚠️ Modified | 0 |
| ✅ Added | 12 |

## ✅ Added

<details><summary>Show new tokens</summary>

- `--aha-transition-component-duration` *(semantic)* = `250ms`
- `--aha-transition-component-duration@reduced` *(semantic)* = `0ms`
- `--aha-transition-component-easing` *(semantic)* = `0.22,0.72,0.22,1`
- `--aha-transition-component-easing@reduced` *(semantic)* = `0,0,1,1`
- `--aha-transition-control-duration` *(semantic)* = `90ms`
- `--aha-transition-control-duration@reduced` *(semantic)* = `0ms`
- `--aha-transition-control-easing` *(semantic)* = `0.2,0.8,0.3,1`
- `--aha-transition-control-easing@reduced` *(semantic)* = `0,0,1,1`
- `--aha-transition-surface-duration` *(semantic)* = `450ms`
- `--aha-transition-surface-duration@reduced` *(semantic)* = `0ms`
- `--aha-transition-surface-easing` *(semantic)* = `0.24,0.64,0.16,1`
- `--aha-transition-surface-easing@reduced` *(semantic)* = `0,0,1,1`

</details>

## Recommended action

1. Bump **MINOR**.
2. Run `npm run tokens:baseline`. It writes the CHANGELOG.md entry automatically.
