// Every component needs a test file with an axe check, a story, and, when people operate it,
// a keyboard test. This fails the build when a new component skips one, so the rule does not
// depend on someone remembering it in review.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const componentsDir = join(root, 'packages/components/src/components');
const storiesDir = join(root, 'apps/docs/stories');

// Components people operate (focus, keys). The rest are static and need no keyboard test.
const interactive = new Set([
  'Accordion',
  'Alert',
  'Button',
  'Checkbox',
  'Combobox',
  'Dialog',
  'Input',
  'Menu',
  'Pagination',
  'Popover',
  'Radio',
  'Select',
  'Switch',
  'Table',
  'Tabs',
  'Textarea',
  'Toast',
  'Tooltip',
]);

const problems = [];

for (const name of readdirSync(componentsDir)) {
  if (!statSync(join(componentsDir, name)).isDirectory()) continue;

  const testFile = join(componentsDir, name, `${name}.test.tsx`);
  if (!existsSync(testFile)) {
    problems.push(`${name}: missing ${name}.test.tsx`);
    continue;
  }

  const test = readFileSync(testFile, 'utf8');
  if (!test.includes('expectNoA11yViolations')) {
    problems.push(`${name}: the test has no axe check (expectNoA11yViolations)`);
  }
  if (interactive.has(name) && !/user\.(keyboard|tab)\(/.test(test)) {
    problems.push(
      `${name}: interactive, but the test never uses the keyboard (user.tab / user.keyboard)`,
    );
  }
  if (!existsSync(join(storiesDir, `${name}.stories.tsx`))) {
    problems.push(`${name}: missing apps/docs/stories/${name}.stories.tsx`);
  }
}

if (problems.length > 0) {
  console.error('Component test check failed:');
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log('Component test check passed.');
