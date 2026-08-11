/**
 * Suggested-password generator for the signup / reset forms.
 *
 * The character classes below are the ones the register and reset schemas in
 * validationSchema.tsx actually check for, so anything produced here passes all
 * five requirements by construction rather than by luck.
 *
 * Look-alike characters (O/0, l/1/I) are left out so a suggested password can be
 * read off the screen and retyped without ambiguity. The double quote is left out
 * of the symbol set too — it is allowed by the validator, but it makes passwords
 * awkward to paste into shells and config files later.
 */

const UPPERCASE = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // no I, O
const LOWERCASE = "abcdefghijkmnopqrstuvwxyz"; // no l
const NUMBERS = "23456789"; // no 0, 1
const SPECIALS = "!@#$%^&*(),.?:{}|<>"; // subset of [!@#$%^&*(),.?\":{}|<>]

const ALL = UPPERCASE + LOWERCASE + NUMBERS + SPECIALS;

const DEFAULT_LENGTH = 16;

/**
 * Random integer in [0, max) from the CSPRNG, using rejection sampling so the
 * result is uniform — a plain `% max` would bias the low end of the range.
 */
const randomInt = (max: number): number => {
  const limit = Math.floor(0xffffffff / max) * max;
  const buf = new Uint32Array(1);
  let value = 0;

  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);

  return value % max;
};

const randomChar = (set: string): string => set[randomInt(set.length)];

/** Fisher-Yates, so the guaranteed characters don't sit in a predictable order. */
const shuffle = (chars: string[]): string[] => {
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars;
};

/**
 * Generate a password that satisfies every rule the form enforces. One character
 * from each required class is seeded first, the remainder is filled from the full
 * alphabet, then the whole thing is shuffled. Returns a different value on every
 * call — it is driven by crypto.getRandomValues, not Math.random.
 */
export const generatePassword = (length: number = DEFAULT_LENGTH): string => {
  // Four classes must be present, so anything shorter can't satisfy the rules.
  const size = Math.max(length, 8);

  const chars = [randomChar(UPPERCASE), randomChar(LOWERCASE), randomChar(NUMBERS), randomChar(SPECIALS)];

  while (chars.length < size) {
    chars.push(randomChar(ALL));
  }

  return shuffle(chars).join("");
};
