// Testy łączenia danych z dwóch urządzeń (czysta logika). Uruchomienie: npm test -w @printcalc/app
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { capEntries, docsEqual, mergeDocs, parseDoc, pruneTombstones, stableJson, TOMBSTONE_DAYS } from '../src/features/account/sync-doc.ts';

const doc = (over = {}) => ({ v: 1, settings: {}, formats: [], sheets: [], history: [], ...over });
const item = (id, t, extra = {}) => ({ id, t, v: { id, name: `n-${id}`, ...extra } });
const dead = (id, t) => ({ id, t, del: 1 });
const ids = (list) => list.filter((e) => !e.del).map((e) => e.id).sort();

describe('łączenie dokumentów', () => {
  test('elementy z obu urządzeń trafiają do wyniku', () => {
    const m = mergeDocs(doc({ formats: [item('a', 10)] }), doc({ formats: [item('b', 20)], history: [item('h1', 5)] }));
    assert.deepEqual(ids(m.formats), ['a', 'b']);
    assert.deepEqual(ids(m.history), ['h1']);
  });

  test('ten sam element: wygrywa nowsza zmiana', () => {
    const a = doc({ formats: [item('a', 10, { name: 'stara' })] });
    const b = doc({ formats: [item('a', 30, { name: 'nowa' })] });
    assert.equal(mergeDocs(a, b).formats[0].v.name, 'nowa');
    assert.equal(mergeDocs(b, a).formats[0].v.name, 'nowa');
  });

  test('usunięcie nowsze niż zmiana usuwa element; zmiana nowsza niż usunięcie go przywraca', () => {
    const removed = mergeDocs(doc({ history: [item('h', 10)] }), doc({ history: [dead('h', 20)] }));
    assert.deepEqual(ids(removed.history), []);
    assert.equal(removed.history[0].del, 1);
    const revived = mergeDocs(doc({ history: [item('h', 30)] }), doc({ history: [dead('h', 20)] }));
    assert.deepEqual(ids(revived.history), ['h']);
  });

  test('ten sam czas: usunięcie wygrywa, a przy dwóch wartościach wynik nie zależy od kolejności', () => {
    const tie = mergeDocs(doc({ sheets: [item('s', 10)] }), doc({ sheets: [dead('s', 10)] }));
    assert.equal(tie.sheets[0].del, 1);
    const x = doc({ sheets: [item('s', 10, { name: 'x' })] });
    const y = doc({ sheets: [item('s', 10, { name: 'y' })] });
    assert.ok(docsEqual(mergeDocs(x, y), mergeDocs(y, x)));
  });

  test('ustawienia łączą się osobno dla każdej pozycji: wygrywa nowsza zmiana', () => {
    const a = doc({ settings: { bleed: { t: 5, v: 3 }, companyName: { t: 8, v: 'Drukarnia A' } } });
    const b = doc({ settings: { bleed: { t: 9, v: 5 }, theme: { t: 2, v: 'light' } } });
    for (const m of [mergeDocs(a, b), mergeDocs(b, a)]) {
      assert.deepEqual(m.settings, { bleed: { t: 9, v: 5 }, companyName: { t: 8, v: 'Drukarnia A' }, theme: { t: 2, v: 'light' } });
    }
    assert.deepEqual(mergeDocs(a, doc()).settings, a.settings);
    assert.deepEqual(mergeDocs(doc(), doc()).settings, {});
  });

  test('ustawienia: ten sam czas daje ten sam wynik na obu urządzeniach', () => {
    const a = doc({ settings: { unit: { t: 4, v: 'mm' } } });
    const b = doc({ settings: { unit: { t: 4, v: 'cm' } } });
    assert.deepEqual(mergeDocs(a, b).settings, mergeDocs(b, a).settings);
  });

  test('łączenie jest powtarzalne: ponowne połączenie z tym samym nic nie zmienia', () => {
    const a = doc({ formats: [item('a', 10), dead('z', 4)], history: [item('h', 7)], settings: { unit: { t: 3, v: 'mm' } } });
    const b = doc({ formats: [item('a', 12, { name: 'inna' }), item('c', 1)], history: [dead('h', 9)] });
    const once = mergeDocs(a, b);
    assert.ok(docsEqual(once, mergeDocs(once, b)));
    assert.ok(docsEqual(once, mergeDocs(a, once)));
    assert.ok(docsEqual(once, mergeDocs(b, a)));
  });
});

describe('porównywanie', () => {
  test('kolejność elementów i pól nie ma znaczenia', () => {
    const a = doc({ formats: [{ id: 'a', t: 1, v: { id: 'a', width: 10, height: 20 } }, item('b', 2)] });
    const b = doc({ formats: [item('b', 2), { id: 'a', t: 1, v: { height: 20, id: 'a', width: 10 } }] });
    assert.ok(docsEqual(a, b));
    assert.equal(stableJson({ b: 1, a: [2, { d: 1, c: undefined }] }), '{"a":[2,{"d":1}],"b":1}');
  });

  test('różnica w czasie, wartości albo usunięciu jest widoczna', () => {
    const base = doc({ formats: [item('a', 1)] });
    assert.ok(!docsEqual(base, doc({ formats: [item('a', 2)] })));
    assert.ok(!docsEqual(base, doc({ formats: [item('a', 1, { name: 'x' })] })));
    assert.ok(!docsEqual(base, doc({ formats: [dead('a', 1)] })));
    assert.ok(!docsEqual(base, doc({ formats: [item('a', 1)], settings: { unit: { t: 1, v: 'mm' } } })));
    assert.ok(docsEqual(doc({ settings: { a: { t: 1, v: 1 }, b: { t: 2, v: 2 } } }), doc({ settings: { b: { t: 2, v: 2 }, a: { t: 1, v: 1 } } })));
  });
});

describe('porządki', () => {
  test('stare nagrobki znikają, świeże i żywe elementy zostają', () => {
    const now = 1_800_000_000_000;
    const old = now - (TOMBSTONE_DAYS + 1) * 86_400_000;
    const d = pruneTombstones(doc({ history: [dead('stary', old), dead('swiezy', now - 1000), item('zywy', old)] }), now);
    assert.deepEqual(d.history.map((e) => e.id), ['swiezy', 'zywy']);
  });

  test('limit historii: zostają najważniejsze, reszta staje się nagrobkami', () => {
    const list = [1, 2, 3, 4, 5].map((n) => ({ id: `h${n}`, t: n, v: { id: `h${n}`, createdAt: n, starred: n === 1 } }));
    const rank = (h) => (h.starred ? 1e15 : 0) + h.createdAt;
    const out = capEntries(list, 3, rank, 1000);
    assert.deepEqual(ids(out), ['h1', 'h4', 'h5']);
    assert.deepEqual(out.filter((e) => e.del).map((e) => [e.id, e.t]), [['h2', 1000], ['h3', 1000]]);
    assert.equal(capEntries(list, 5, rank, 1000), list);
  });
});

describe('dane z serwera', () => {
  test('poprawny dokument przechodzi; śmieci w listach są pomijane', () => {
    const p = parseDoc({ v: 1, settings: { unit: { t: 4, v: 'cm' }, zle: { t: 'x', v: 1 }, puste: null }, formats: [item('a', 1), { id: 5 }, null, { id: 'b', t: 'x' }, dead('c', 3), { id: 'd', t: 2 }], sheets: 'nie-lista' });
    assert.equal(p.ok, true);
    assert.deepEqual(p.doc.formats.map((e) => e.id), ['a', 'c']);
    assert.deepEqual(p.doc.sheets, []);
    assert.deepEqual(p.doc.history, []);
    assert.deepEqual(p.doc.settings, { unit: { t: 4, v: 'cm' } });
  });

  test('dokument z nowszej wersji aplikacji nie jest ruszany; nie-dokument jest odrzucany', () => {
    assert.deepEqual(parseDoc({ v: 2, formats: [] }), { ok: false, reason: 'newer' });
    assert.deepEqual(parseDoc(null), { ok: false, reason: 'invalid' });
    assert.deepEqual(parseDoc([]), { ok: false, reason: 'invalid' });
    assert.deepEqual(parseDoc({ formats: [] }), { ok: false, reason: 'invalid' });
  });
});
