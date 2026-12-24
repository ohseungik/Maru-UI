/**
 * The first letter of the first and of the last word: "Grace Hopper" gives "GH". A name
 * written as one word, as Korean names usually are, gives its first character.
 */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  // Array.from splits by code point, so a character outside the BMP is not cut in half.
  return picked
    .map((word) => Array.from(word ?? '')[0] ?? '')
    .join('')
    .toUpperCase();
}
