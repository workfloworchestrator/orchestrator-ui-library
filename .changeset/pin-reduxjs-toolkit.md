---
"@orchestrator-ui/orchestrator-ui-components": patch
---

Build the library with `@reduxjs/toolkit` 2.14.0. The published type files copy types from the toolkit version used for the build. A build with 2.16.0 broke apps on an older toolkit with many "implicitly has an 'any' type" errors. Apps need `@reduxjs/toolkit` 2.14.0 or newer.
