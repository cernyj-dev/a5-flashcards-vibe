// Light / dark theme. Loaded in <head> so the saved choice is applied before the first paint.
//
// The saved choice is 'light' or 'dark'. With nothing saved the page follows the system
// setting ("auto"): styles.css switches on prefers-color-scheme by itself, and this file
// only sets data-theme when the user has picked a side.
(function (root) {
  'use strict';

  var KEY = 'palavras.theme.v1';
  var META_COLOR = { light: '#1b4b9b', dark: '#0e1320' }; // browser toolbar colour on phones
  var LABEL = { auto: 'Auto', light: 'Light', dark: 'Dark' };

  function read(storage) {
    try {
      var v = (storage || root.localStorage).getItem(KEY);
      return v === 'light' || v === 'dark' ? v : 'auto';
    } catch (e) {
      return 'auto'; // storage blocked: just follow the system
    }
  }

  // Returns false if the choice could not be saved (it still applies until the page closes).
  function write(pref, storage) {
    try {
      var s = storage || root.localStorage;
      if (pref === 'light' || pref === 'dark') s.setItem(KEY, pref);
      else s.removeItem(KEY);
      return true;
    } catch (e) {
      return false;
    }
  }

  function systemDark() {
    return !!(root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  // What is actually shown: 'light' or 'dark'.
  function effective(pref) {
    return pref === 'auto' ? (systemDark() ? 'dark' : 'light') : pref;
  }

  // The order the button cycles through. The first press always switches to the opposite
  // of what you see now, so it visibly does something.
  function cycle() {
    return systemDark() ? ['auto', 'light', 'dark'] : ['auto', 'dark', 'light'];
  }

  function next(pref) {
    var c = cycle();
    return c[(c.indexOf(pref) + 1) % c.length];
  }

  function apply(pref) {
    var html = root.document.documentElement;
    if (pref === 'light' || pref === 'dark') html.setAttribute('data-theme', pref);
    else html.removeAttribute('data-theme');
    var meta = root.document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', META_COLOR[effective(pref)]);
  }

  var api = {
    KEY: KEY, LABEL: LABEL,
    read: read, write: write, systemDark: systemDark, effective: effective,
    cycle: cycle, next: next, apply: apply
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Theme = api;

  if (root.document) {
    apply(read());
    // Following the system: keep the toolbar colour right when the system theme changes.
    if (root.matchMedia) {
      var mq = root.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () { if (read() === 'auto') apply('auto'); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
