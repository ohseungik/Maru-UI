#!/usr/bin/env bash
# fix-lint: apps/demo/src/App.tsx의 eslint-disable 주석 위치를 tabIndex 줄로 옮깁니다 (step 32 이후)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
PATCH="$(mktemp)"
trap 'rm -f "$PATCH"' EXIT
cat > "$PATCH" <<'MARU_PATCH_EOF'
diff --git a/apps/demo/src/App.tsx b/apps/demo/src/App.tsx
index 1b3f9bf..5fa42f7 100644
--- a/apps/demo/src/App.tsx
+++ b/apps/demo/src/App.tsx
@@ -157,12 +157,12 @@ export function App() {
 
       <main className={styles.main}>
         {/* The list scrolls, so it takes focus to be scrolled with the keyboard. */}
-        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll area has to be focusable, or a keyboard cannot scroll it */}
         <div
           ref={logRef}
           className={styles.log}
           role="region"
           aria-label="Conversation"
+          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll area has to be focusable, or a keyboard cannot scroll it
           tabIndex={0}
           onScroll={handleScroll}
         >
MARU_PATCH_EOF

if git apply --check -R "$PATCH" 2>/dev/null; then
  echo "이미 적용되어 있습니다."
elif git apply --check "$PATCH"; then
  git apply "$PATCH"
  echo "적용 완료."
else
  echo "패치를 적용할 수 없습니다. step 32가 적용되어 있는지 확인해 주세요." >&2
  exit 1
fi
echo "다음: pnpm lint"
