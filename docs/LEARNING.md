# Learning notes

## 29 December 2026
- **Single source of truth.** `content/` and `data/facts.json` feed the site and the GitHub profile. Try next: add one
  new fact to `scripts/refresh.mjs` yourself.
- **Scheduled pipeline.** `.github/workflows/refresh.yml` reads, checks, builds and publishes. Try next: run it by hand
  from the Actions tab and read each step's log.
- **Guard before publish.** The rules test refuses a console whose sentences no longer match the program. Try next:
  change one expected rule name and watch the test fail.
