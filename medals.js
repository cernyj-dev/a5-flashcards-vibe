// Medals: awarded when you finish a round, based on how many of its cards you marked Known.
// No DOM access here. Saved separately from the card schedule (see schedule.js).
//
//   gold   >= 90% of the round's cards known
//   silver >= 75%
//   bronze >= 50%
//   below that: no medal (unmarked cards count as not known)
(function (root) {
  'use strict';

  var KEY = 'palavras.medals.v1';
  var TIERS = ['bronze', 'silver', 'gold']; // lowest to highest
  var PERCENT = { bronze: 50, silver: 75, gold: 90 };
  var MAX_RECENT = 20;
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  // The best medal earned with `known` of `total` cards, or null. Integer maths only,
  // so 9 of 10 is exactly 90% and not 89.999...
  function tierFor(known, total) {
    if (!(total > 0)) return null;
    for (var i = TIERS.length - 1; i >= 0; i--) {
      if (known * 100 >= PERCENT[TIERS[i]] * total) return TIERS[i];
    }
    return null;
  }

  // How many known cards a round of `total` needs for `tier`.
  function needed(tier, total) { return Math.ceil(PERCENT[tier] * total / 100); }

  // The next medal up from `tier` (null = none yet), or null if already gold.
  function nextTier(tier) {
    var i = tier === null ? -1 : TIERS.indexOf(tier);
    return TIERS[i + 1] || null;
  }

  function empty() { return { v: 1, counts: { bronze: 0, silver: 0, gold: 0 }, recent: [] }; }

  function clone(d) {
    return {
      v: 1,
      counts: { bronze: d.counts.bronze, silver: d.counts.silver, gold: d.counts.gold },
      recent: d.recent.map(function (e) { return { id: e.id, tier: e.tier, known: e.known, total: e.total, date: e.date }; })
    };
  }

  // Record the result of a round. Pure: returns new data and never changes `data`.
  // Each round has one id, so finishing the same round twice (you went back and changed
  // a mark) replaces its medal instead of adding a second one.
  function record(data, entry) {
    var d = clone(data);
    for (var i = 0; i < d.recent.length; i++) {
      if (d.recent[i].id === entry.id) {
        var old = d.recent.splice(i, 1)[0];
        d.counts[old.tier] = Math.max(0, d.counts[old.tier] - 1);
        break;
      }
    }
    if (entry.tier) {
      d.recent.unshift({ id: entry.id, tier: entry.tier, known: entry.known, total: entry.total, date: entry.date });
      d.counts[entry.tier]++;
      d.recent = d.recent.slice(0, MAX_RECENT);
    }
    return d;
  }

  function count(data) { return data.counts.bronze + data.counts.silver + data.counts.gold; }

  // ---- Saving --------------------------------------------------------------
  function nonNegInt(n) { return Number.isInteger(n) && n >= 0; }

  function validEntry(e) {
    return e && typeof e === 'object' && typeof e.id === 'string' && TIERS.indexOf(e.tier) !== -1 &&
      nonNegInt(e.known) && nonNegInt(e.total) && e.total > 0 && e.known <= e.total &&
      typeof e.date === 'string' && DATE_RE.test(e.date);
  }

  // Anything unreadable is ignored (you simply start with an empty collection).
  function load(storage) {
    var data = empty(), ok = true;
    try {
      var raw = (storage || root.localStorage).getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.v === 1 && s.counts && typeof s.counts === 'object') {
          TIERS.forEach(function (t) { if (nonNegInt(s.counts[t])) data.counts[t] = s.counts[t]; });
          if (Array.isArray(s.recent)) data.recent = s.recent.filter(validEntry).slice(0, MAX_RECENT);
        }
      }
    } catch (e) {
      ok = false;
    }
    return { data: data, ok: ok };
  }

  function save(data, storage) {
    try {
      (storage || root.localStorage).setItem(KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  var api = {
    KEY: KEY, TIERS: TIERS, PERCENT: PERCENT,
    tierFor: tierFor, needed: needed, nextTier: nextTier,
    empty: empty, record: record, count: count, load: load, save: save
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Medals = api;
})(typeof window !== 'undefined' ? window : globalThis);
