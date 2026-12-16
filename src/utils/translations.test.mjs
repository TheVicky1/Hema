import test from 'node:test';
import assert from 'node:assert/strict';

import { TRANSLATIONS, resolveLocale, translate, syncDocumentLang} from './translations.js';

test('every supported locale defines the same keys as English', () => {
  const englishKeys = Object.keys(TRANSLATIONS.en).sort();
  for (const locale of ['hi', 'es']) {
    assert.deepEqual(Object.keys(TRANSLATIONS[locale]).sort(), englishKeys, locale);
  }
});

test('resolveLocale keeps supported locales and falls back to English', () => {
  assert.equal(resolveLocale('es'), 'es');
  assert.equal(resolveLocale('fr'), 'en');
  assert.equal(resolveLocale(null), 'en');
});

test('translate returns the localized label and falls back to English', () => {
  assert.equal(translate('hi', 'findDonors'), 'रक्तदाता खोजें');
  assert.equal(translate('es', 'about'), 'Acerca de');
  assert.equal(translate('xx', 'about'), 'About');
});

test('syncDocumentLang is safe when document is absent', () => {
  assert.equal(syncDocumentLang('hi'), 'hi');
  assert.equal(syncDocumentLang('xx'), 'en');
});

test('syncDocumentLang updates document.documentElement.lang for supported locales', () => {
  const originalDocument = globalThis.document;
  globalThis.document = { documentElement: { lang: 'en' } };
  try {
    for (const locale of ['en', 'hi', 'es']) {
      assert.equal(syncDocumentLang(locale), locale);
      assert.equal(globalThis.document.documentElement.lang, locale);
    }
    assert.equal(syncDocumentLang('fr'), 'en');
    assert.equal(globalThis.document.documentElement.lang, 'en');
  } finally {
    if (originalDocument === undefined) {
      delete globalThis.document;
    } else {
      globalThis.document = originalDocument;
    }
  }
});
