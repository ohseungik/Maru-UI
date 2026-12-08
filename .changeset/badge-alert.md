---
'@ohseungik/maru-ui': minor
---

Add `Badge` (a short status label) and `Alert` (an inline message). Both have `neutral`, `info`, `success` and `danger` tones that reuse the existing text tokens. `Alert` is plain content unless `live` is set, then it announces itself (`role="alert"` for errors, `role="status"` otherwise), and it can be dismissed with `onDismiss`.
