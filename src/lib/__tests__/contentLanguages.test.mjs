/**
 * The builder-side half of content localisation.
 *
 * The case that matters most here is the one that shipped broken: a field whose
 * value is a localised object rather than a string. Publishing called .trim()
 * straight on it, which threw a TypeError that handleSave's catch reported as a
 * bare "Failed to save flow" — no stack, no field name, nothing to act on.
 * Optional chaining does not help: `?.` guards null, not "not a function".
 *
 * Run: node src/lib/__tests__/contentLanguages.test.mjs
 */

import {
  defaultValueOf,
  rawValueFor,
  resolveLocalized,
  setLocalized,
  isLocalized,
  allLengthsOver,
  normalizeLanguage,
  fallbackChain,
} from '../contentLanguages.ts';

let failed = 0;
const eq = (actual, expected, message) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    console.error(`FAIL: ${message}\n  got  ${JSON.stringify(actual)}\n  want ${JSON.stringify(expected)}`);
    failed += 1;
  } else {
    console.log(`ok  ${message}`);
  }
};
const ok = (cond, message) => eq(!!cond, true, message);

const L = (map) => ({ __i18n: true, ...map });

// --- the publish crash ------------------------------------------------------
// `filled()` in getInvalidNodes is exactly this expression. It must never throw,
// whatever shape the field is in.
const filled = (value) => defaultValueOf(value, 'en').trim();

eq(filled('Do you want to book?'), 'Do you want to book?', 'plain string is readable');
eq(filled(L({ en: 'Yes' })), 'Yes', 'localised default is readable');
eq(filled(L({ hi: 'हाँ' })), 'हाँ', 'translation-only field still counts as filled');
eq(filled(undefined), '', 'undefined does not throw');
eq(filled(null), '', 'null does not throw');
eq(filled(''), '', 'empty string does not throw');
eq(filled({}), '', 'a bare object does not throw');
eq(filled(L({})), '', 'an empty wrapper does not throw');

// --- what the editor shows in each tab --------------------------------------
const greeting = L({ en: 'Hello', mr: 'नमस्कार' });

eq(rawValueFor(greeting, 'en', 'en'), 'Hello', 'default tab shows its own text');
eq(rawValueFor(greeting, 'mr', 'en'), 'नमस्कार', 'Marathi tab shows Marathi');
eq(rawValueFor(L({ en: 'Hello' }), 'mr', 'en'), '',
  'an untranslated field leaves the Marathi tab EMPTY, not prefilled with English');
eq(rawValueFor('plain', 'mr', 'en'), '',
  'a plain string belongs to the default language only');
eq(rawValueFor('plain', 'en', 'en'), 'plain', 'and shows on the default tab');

// --- writing back -----------------------------------------------------------
eq(setLocalized('Hello', 'en', 'Hi there', 'en'), 'Hi there',
  'editing the default of a plain string keeps it a plain string');
ok(isLocalized(setLocalized('Hello', 'mr', 'नमस्कार', 'en')),
  'adding a second language promotes the field');
eq(setLocalized(greeting, 'mr', '', 'en'), 'Hello',
  'clearing the last translation collapses back to a plain string');
// Deliberately NOT collapsed to a plain string. A plain string means "the
// default language's text", so collapsing here would quietly promote the
// Marathi into English rather than recording that English is now blank.
eq(setLocalized(L({ en: 'Hello', mr: 'नमस्कार' }), 'en', '', 'en'), L({ mr: 'नमस्कार' }),
  'clearing the default keeps the wrapper so Marathi does not become the English');

// --- routing keys never move with the contact's language --------------------
const yes = L({ en: 'Yes', mr: 'होय' });
eq(defaultValueOf(yes, 'en'), 'Yes',
  'the id is minted from the default language, not the tab on screen');
eq(`f123456___node-1___${defaultValueOf(yes, 'en')}`, 'f123456___node-1___Yes',
  'so the sent id and the matched condition value are the same string');
ok(!`${defaultValueOf(yes, 'en')}`.includes('[object Object]'),
  'and never stringifies the wrapper');

// --- length limits are per language -----------------------------------------
const longLabel = L({ en: 'Book appointment', mr: 'भेटीची वेळ निश्चित करा' });
const over = allLengthsOver(longLabel, 20, ['en', 'mr']);
eq(over.map((o) => o.language), ['mr'],
  'only the language that actually overruns is reported');
eq(allLengthsOver(L({ en: 'Yes', mr: 'होय' }), 20, ['en', 'mr']), [],
  'nothing reported when every language fits');
eq(allLengthsOver(undefined, 20, ['en', 'mr']), [], 'an empty field does not throw');

// --- fallbacks --------------------------------------------------------------
eq(resolveLocalized(L({ en: 'Hello', hi: 'नमस्ते' }), 'mr', 'en'), 'नमस्ते',
  'Marathi falls to Hindi before English');
eq(fallbackChain('mr', 'en'), ['mr', 'hi', 'en'], 'Marathi chain');
eq(normalizeLanguage('mr-IN'), 'mr', 'regional tags narrow to the base language');
eq(normalizeLanguage('klingon'), null, 'unsupported languages are refused');

console.log(failed === 0
  ? '\nALL BUILDER LOCALISATION TESTS PASSED'
  : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
