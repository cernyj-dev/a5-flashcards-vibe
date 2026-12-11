// Spaced repetition (Leitner boxes) and saving to localStorage. No DOM access here.
//
// Every card has a record { box, due, lapses, reps }:
//   box    0..5   how well the card is known. 0 = new or recently forgotten.
//   due    'YYYY-MM-DD' (local time). The card is due when due <= today.
//   lapses how many times it was marked "to review"; makes a card come back sooner.
//   reps   how many times it was answered.
//
// Known      -> up one box; next due = today + INTERVALS[box] days (shortened by lapses).
// To review  -> back to box 0, due today, lapses + 1.
// Known on a card that is not due yet (extra practice) changes nothing.
(function (root) {
  'use strict';

  var KEY = 'palavras.progress.v1';
  var INTERVALS = [0, 1, 3, 7, 16, 35]; // days until the card is due again, per box
  var MAX_BOX = INTERVALS.length - 1;
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function format(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parts(s) { var p = s.split('-'); return [Number(p[0]), Number(p[1]), Number(p[2])]; }

  function today() { return format(new Date()); }

  function addDays(dateStr, n) {
    var p = parts(dateStr);
    return format(new Date(p[0], p[1] - 1, p[2] + n)); // local date arithmetic, DST-safe
  }

  // Whole days from a to b (b - a).
  function daysBetween(a, b) {
    var pa = parts(a), pb = parts(b);
    return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000);
  }

  function fresh(t) { return { box: 0, due: t, lapses: 0, reps: 0 }; }
  function copy(r) { return { box: r.box, due: r.due, lapses: r.lapses, reps: r.reps }; }
  function isDue(rec, t) { return rec.due <= t; }

  // Days until the next review once a card has reached `box`. Cards that were forgotten
  // often get shorter gaps (up to 2x shorter after 4 lapses), never less than 1 day.
  function interval(box, lapses) {
    var base = INTERVALS[box];
    if (base === 0) return 0;
    return Math.max(1, Math.round(base / (1 + 0.25 * Math.min(lapses, 4))));
  }

  // The record after the card is marked. Pure: never changes `rec`.
  function apply(rec, mark, t) {
    if (mark === 'review') {
      return { box: 0, due: t, lapses: rec.lapses + 1, reps: rec.reps + 1 };
    }
    if (!isDue(rec, t)) return copy(rec); // practising early: leave the schedule alone
    var box = Math.min(rec.box + 1, MAX_BOX);
    return { box: box, due: addDays(t, interval(box, rec.lapses)), lapses: rec.lapses, reps: rec.reps + 1 };
  }

  // Ids that are due, most urgent first: lowest box, then most lapses, then deck order.
  function dueIds(ids, records, t) {
    return ids
      .map(function (id, i) { return { id: id, i: i, r: records[id] }; })
      .filter(function (x) { return isDue(x.r, t); })
      .sort(function (a, b) { return (a.r.box - b.r.box) || (b.r.lapses - a.r.lapses) || (a.i - b.i); })
      .map(function (x) { return x.id; });
  }

  // The earliest future due date and how many cards are due on it, or null.
  function nextDue(ids, records, t) {
    var best = null, n = 0;
    ids.forEach(function (id) {
      var d = records[id].due;
      if (d <= t) return;
      if (best === null || d < best) { best = d; n = 1; }
      else if (d === best) n++;
    });
    return best === null ? null : { date: best, count: n };
  }

  // ---- Saving --------------------------------------------------------------
  function validRecord(r) {
    return r && typeof r === 'object' &&
      Number.isInteger(r.box) && r.box >= 0 && r.box <= MAX_BOX &&
      typeof r.due === 'string' && DATE_RE.test(r.due) &&
      Number.isInteger(r.lapses) && r.lapses >= 0 &&
      Number.isInteger(r.reps) && r.reps >= 0;
  }

  // Records for exactly the given ids: saved ones where valid, fresh ones otherwise.
  // Anything unreadable is ignored instead of crashing the app.
  function load(ids, t, storage) {
    var records = {}, saved = {}, ok = true;
    try {
      var raw = (storage || root.localStorage).getItem(KEY);
      if (raw) {
        var data = JSON.parse(raw);
        if (data && data.v === 1 && data.cards && typeof data.cards === 'object') saved = data.cards;
      }
    } catch (e) {
      ok = false; // storage blocked or unavailable
    }
    ids.forEach(function (id) {
      records[id] = validRecord(saved[id]) ? copy(saved[id]) : fresh(t);
    });
    return { records: records, ok: ok };
  }

  function save(records, storage) {
    try {
      (storage || root.localStorage).setItem(KEY, JSON.stringify({ v: 1, cards: records }));
      return true;
    } catch (e) {
      return false;
    }
  }

  var api = {
    KEY: KEY, INTERVALS: INTERVALS, MAX_BOX: MAX_BOX,
    today: today, addDays: addDays, daysBetween: daysBetween,
    fresh: fresh, copy: copy, isDue: isDue, interval: interval, apply: apply,
    dueIds: dueIds, nextDue: nextDue, load: load, save: save
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Schedule = api;
})(typeof window !== 'undefined' ? window : globalThis);
