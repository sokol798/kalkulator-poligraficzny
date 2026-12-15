// Statystyki panelu administratora (czysta logika). Uruchomienie: npm test -w @printcalc/app
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { activityOf, countries, DAY, filterUsers, newPerDay, newPerWeek, overview, weekStart } from '../src/features/admin/admin-stats.ts';

const NOW = new Date(2026, 11, 15, 15, 0).getTime(); // wtorek 15 grudnia 2026, 15:00
const u = (over = {}) => ({ email: 'a@b.pl', name: '', country: 'PL', dataBytes: 0, createdAt: NOW - 100 * DAY, lastUsedAt: null, ...over });

describe('aktywność kont', () => {
  test('przedziały ostatniej aktywności', () => {
    assert.equal(activityOf({ lastUsedAt: NOW - 3600_000 }, NOW), 'today');
    assert.equal(activityOf({ lastUsedAt: NOW - 3 * DAY }, NOW), 'week');
    assert.equal(activityOf({ lastUsedAt: NOW - 20 * DAY }, NOW), 'month');
    assert.equal(activityOf({ lastUsedAt: NOW - 45 * DAY }, NOW), 'older');
    assert.equal(activityOf({ lastUsedAt: null }, NOW), 'none');
  });
});

describe('przegląd', () => {
  const users = [
    u({ createdAt: NOW - 2 * DAY, lastUsedAt: NOW - 2 * DAY + 60_000 }), // nowe, nie wróciło
    u({ createdAt: NOW - 3 * DAY, lastUsedAt: NOW - 1000, dataBytes: 500 }), // nowe, wróciło, aktywne dziś
    u({ createdAt: NOW - 10 * DAY, lastUsedAt: NOW - 9 * DAY }), // poprzedni tydzień, wróciło
    u({ createdAt: NOW - 60 * DAY, lastUsedAt: null, dataBytes: 1500 }),
    u({ createdAt: NOW - 3600_000, lastUsedAt: NOW - 3600_000 }), // założone godzinę temu – nie liczy się do „wracają”
  ];
  const o = overview(users, NOW);

  test('nowe konta: 7 dni, poprzednie 7 dni, 30 dni', () => {
    assert.equal(o.total, 5);
    assert.equal(o.new7, 3);
    assert.equal(o.newPrev7, 1);
    assert.equal(o.new30, 4);
  });

  test('aktywne i powroty', () => {
    assert.equal(o.active7, 3);
    assert.equal(o.active30, 4);
    assert.equal(o.returnBase, 4);
    assert.equal(o.returning, 2);
  });

  test('dane na kontach i rozkład aktywności sumuje się do wszystkich kont', () => {
    assert.equal(o.withData, 2);
    assert.equal(o.dataBytes, 2000);
    assert.equal(o.activity.reduce((s, a) => s + a.users, 0), 5);
    assert.equal(o.activity.find((a) => a.key === 'none').users, 1);
  });
});

describe('nowe konta w czasie', () => {
  test('dni: 30 kolejnych dni, ostatni to dziś', () => {
    const days = newPerDay([u({ createdAt: NOW - 1000 }), u({ createdAt: NOW - 1000 }), u({ createdAt: NOW - 29 * DAY })], NOW);
    assert.equal(days.length, 30);
    assert.equal(days.at(-1).users, 2);
    assert.equal(days[0].users, 1);
    assert.equal(days.reduce((s, d) => s + d.users, 0), 3);
  });

  test('tygodnie zaczynają się w poniedziałek', () => {
    const monday = weekStart(NOW);
    assert.equal(new Date(monday).getDay(), 1);
    assert.equal(new Date(monday).getDate(), 14);
    const weeks = newPerWeek([u({ createdAt: monday + 1000 }), u({ createdAt: monday - 1000 })], NOW, 12);
    assert.equal(weeks.length, 12);
    assert.equal(weeks.at(-1).users, 1);
    assert.equal(weeks.at(-2).users, 1);
  });
});

describe('kraje i filtry', () => {
  const list = [
    u({ email: 'ola@x.pl', country: 'PL', lastUsedAt: NOW - DAY, createdAt: NOW - 2 * DAY }),
    u({ email: 'jan@x.pl', country: 'PL', lastUsedAt: NOW - 40 * DAY }),
    u({ email: 'hans@x.de', country: 'DE', lastUsedAt: NOW - 3 * DAY }),
    u({ email: 'anon@x.pl', country: '' }),
  ];

  test('kraje od największego, nieznany na końcu, aktywni w 30 dni', () => {
    const c = countries(list, NOW);
    assert.deepEqual(
      c.map((x) => [x.country, x.users, x.active30]),
      [
        ['PL', 2, 1],
        ['DE', 1, 1],
        ['', 1, 0],
      ],
    );
  });

  test('filtr kraju, aktywności i wyszukiwanie', () => {
    assert.deepEqual(filterUsers(list, { country: 'PL' }, NOW).map((x) => x.email), ['ola@x.pl', 'jan@x.pl']);
    assert.deepEqual(filterUsers(list, { filter: 'active7', sort: 'email' }, NOW).map((x) => x.email), ['hans@x.de', 'ola@x.pl']);
    assert.deepEqual(filterUsers(list, { filter: 'inactive30', sort: 'email' }, NOW).map((x) => x.email), ['anon@x.pl', 'jan@x.pl']);
    assert.deepEqual(filterUsers(list, { filter: 'new7' }, NOW).map((x) => x.email), ['ola@x.pl']);
    assert.deepEqual(filterUsers(list, { q: 'HANS' }, NOW).map((x) => x.email), ['hans@x.de']);
    assert.deepEqual(filterUsers(list, { country: '' }, NOW).map((x) => x.email), ['anon@x.pl']);
  });

  test('sortowanie wg ostatniej aktywności', () => {
    assert.deepEqual(filterUsers(list, { sort: 'active' }, NOW).map((x) => x.email), ['ola@x.pl', 'hans@x.de', 'jan@x.pl', 'anon@x.pl']);
  });
});
