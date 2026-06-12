// Sign-language image resolver.
// - Per-letter PNG images (EN A-Z, AR letters) for fingerspelling
// - Word-level sign dictionary (emoji) for common phrases
// - Keyboard row layouts for the on-screen sign keyboard

// Match anything that is itself an emoji / pictographic glyph.
const EMOJI_RE = /\p{Extended_Pictographic}/u;

/** True if `ch` is an emoji / pictographic glyph (and so already a sign). */
export function isEmoji(ch: string): boolean {
  return !!ch && EMOJI_RE.test(ch);
}

// Arabic char → ASCII filename (Vite/static hosting can choke on raw Arabic in URLs).
const arFile: Record<string, string> = {
  "ا": "alef", "ب": "ba", "ت": "ta", "ث": "tha", "ج": "jeem", "ح": "hha",
  "خ": "kha", "د": "dal", "ذ": "thal", "ر": "ra", "ز": "zay", "س": "seen",
  "ش": "sheen", "ص": "sad", "ض": "dad", "ط": "tah", "ظ": "zah", "ع": "ain",
  "غ": "ghain", "ف": "fa", "ق": "qaf", "ك": "kaf", "ل": "lam", "م": "meem",
  "ن": "noon", "ه": "heh", "و": "waw", "ي": "ya",
};

const publicAsset = (path: string) => {
  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}` || normalizedPath;
};

/** Returns a real sign-language image URL for a single character, or null. */
export function getSignImage(ch: string): string | null {
  if (!ch || isEmoji(ch)) return null;
  const upper = ch.toUpperCase();
  if (/^[A-Z]$/.test(upper)) return publicAsset(`/signs/en/${upper}.png`);
  const file = arFile[ch];
  if (file) return publicAsset(`/signs/ar/${file}.png`);
  return null;
}


export const EN_ROWS = [
  ["Q","W","E","R","T","Y","U","I","O","P"],
  ["A","S","D","F","G","H","J","K","L"],
  ["Z","X","C","V","B","N","M"],
];

// Visual order assumes the keyboard renders RTL (dir="rtl") via flex —
// the FIRST item in each array is shown on the RIGHT (matches a physical Arabic keyboard).
export const AR_ROWS = [
  ["ج","ح","خ","ه","ع","غ","ف","ق","ث","ص","ض"],
  ["ك","م","ن","ت","ا","ل","ب","ي","س","ش"],
  ["ط","ظ","ز","و","ة","ى","ر","ؤ","ء","ئ"],
];
