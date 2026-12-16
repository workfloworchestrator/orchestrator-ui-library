---
"@orchestrator-ui/orchestrator-ui-components": patch
---

Build the library with `@reduxjs/toolkit` 2.14.0. The published type files copy types from the toolkit version used for the build. A build with 2.16.0 broke apps on an older toolkit with many "implicitly has an 'any' type" errors. Apps on `@reduxjs/toolkit` 2.14.0 or newer work (tested with 2.14.0 and 2.16.0). Apps on 2.13.0 or older get type errors.
