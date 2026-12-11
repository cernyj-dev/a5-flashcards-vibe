(function () {
  'use strict';

  var CARDS = window.CARDS;
  var BY_ID = {};
  CARDS.forEach(function (c) { BY_ID[c.id] = c; });
  var ORIGINAL_ORDER = CARDS.map(function (c) { return c.id; });

  // ---- State ---------------------------------------------------------------
  var loaded = Schedule.load(ORIGINAL_ORDER, Schedule.today());
  var loadedMedals = Medals.load();
  var roundCounter = 0;

  var state = {
    // Saved between visits: one schedule record per card (see schedule.js).
    records: loaded.records,
    medals: loadedMedals.data,     // collection of medals earned (see medals.js)
    storageOk: loaded.ok && loadedMedals.ok,
    // This session only:
    roundId: '',                   // identifies the current attempt, so it earns at most one medal
    mode: 'due',                   // 'due' = cards due today, 'all' = every card
    sessionDeck: [],               // the cards this session started with (what Restart goes back to)
    order: [],                     // card ids in the current order
    index: 0,                      // position in `order`
    marks: {},                     // id -> 'known' | 'review', this round only
    base: {},                      // id -> schedule record before it was first marked this round
    flipped: false,
    reviewRound: false,            // true while studying only the cards marked 'to review'
    view: 'study'                  // 'study' | 'summary'
  };

  // ---- Elements ------------------------------------------------------------
  function $(id) { return document.getElementById(id); }
  var el = {
    studyView: $('study-view'),
    summaryView: $('summary-view'),
    progressLabel: $('progress-label'),
    progressText: $('progress-text'),
    progressBar: $('progress-bar'),
    barFill: $('bar-fill'),
    statusPill: $('status-pill'),
    speak: $('btn-speak'),
    card: $('card'),
    frontWord: $('front-word'),
    backMeaning: $('back-meaning'),
    backSay: $('back-say'),
    examplePt: $('back-example-pt'),
    exampleEn: $('back-example-en'),
    btnReview: $('btn-review'),
    btnKnown: $('btn-known'),
    btnPrev: $('btn-prev'),
    btnNext: $('btn-next'),
    deckList: $('deck-list'),
    shuffle: $('btn-shuffle'),
    restart: $('btn-restart'),
    summaryTitle: $('summary-title'),
    summaryLede: $('summary-lede'),
    countKnown: $('count-known'),
    countReview: $('count-review'),
    unmarkedLine: $('count-unmarked-line'),
    countUnmarked: $('count-unmarked'),
    listKnownWrap: $('list-known-wrap'),
    listKnown: $('list-known'),
    listReviewWrap: $('list-review-wrap'),
    listReview: $('list-review'),
    backToCards: $('btn-back-to-cards'),
    summaryRestart: $('btn-summary-restart'),
    reviewRoundBtn: $('btn-review-round'),
    modeDue: $('mode-due'),
    modeAll: $('mode-all'),
    countDue: $('count-due'),
    countAll: $('count-all'),
    dueNote: $('due-note'),
    resetProgress: $('btn-reset-progress'),
    theme: $('btn-theme'),
    themeUse: $('theme-icon'),
    themeLabel: $('theme-label'),
    summaryResult: $('summary-result'),
    medalBlock: $('medal-block'),
    medalUse: $('medal-use'),
    medalTitle: $('medal-title'),
    medalHint: $('medal-hint'),
    medalLatest: $('medal-latest'),
    toast: $('toast')
  };

  var STATUS_TEXT = { known: 'Known', review: 'To review', none: 'Not marked yet' };
  var STATUS_ICON = { known: '✓', review: '↻', none: '' };

  // ---- Helpers -------------------------------------------------------------
  function currentCard() { return BY_ID[state.order[state.index]]; }
  function total() { return state.order.length; }

  function shuffled(ids) {
    var a = ids.slice();
    for (var attempt = 0; attempt < 20; attempt++) {
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      if (a.some(function (id, k) { return id !== ids[k]; })) return a;
    }
    // Practically unreachable; guarantees a different order anyway.
    a.push(a.shift());
    return a;
  }

  var toastTimer = null;
  function toast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove('show'); }, 1800);
  }

  // Put the card back on its front face instantly (no flip animation), so the
  // next card's answer is never visible while the content is swapped.
  function snapToFront() {
    state.flipped = false;
    el.card.classList.add('no-anim');
    el.card.classList.remove('is-flipped');
    void el.card.offsetWidth; // force reflow so the class change applies without a transition
    el.card.classList.remove('no-anim');
  }

  function playEnter() {
    el.card.classList.remove('enter');
    void el.card.offsetWidth;
    el.card.classList.add('enter');
  }

  // ---- Rendering -----------------------------------------------------------
  function renderCard() {
    var c = currentCard();
    el.frontWord.textContent = c.pt;
    el.backMeaning.textContent = c.en;
    el.backSay.textContent = 'say: ' + c.say;
    el.examplePt.textContent = c.examplePt;
    el.exampleEn.textContent = c.exampleEn;
    el.card.classList.toggle('is-flipped', state.flipped);
    el.card.setAttribute('aria-pressed', String(state.flipped));
    el.card.setAttribute(
      'aria-label',
      state.flipped
        ? c.pt + ' means ' + c.en + '. Press to flip back.'
        : 'Flashcard: ' + c.pt + '. Press to reveal the English meaning.'
    );
  }

  function renderProgress() {
    var n = total();
    var pos = state.view === 'summary' ? n : state.index + 1;
    el.progressLabel.textContent = state.reviewRound ? 'Review round' : 'Card';
    el.progressText.textContent = pos + ' / ' + n;
    el.progressBar.setAttribute('aria-valuemax', String(n));
    el.progressBar.setAttribute('aria-valuenow', String(pos));
    el.barFill.style.width = (pos / n * 100) + '%';
  }

  function renderMarks() {
    var id = state.order[state.index];
    var mark = state.marks[id] || 'none';
    el.statusPill.dataset.status = mark;
    el.statusPill.textContent = (STATUS_ICON[mark] ? STATUS_ICON[mark] + ' ' : '') + STATUS_TEXT[mark];
    el.btnKnown.setAttribute('aria-pressed', String(mark === 'known'));
    el.btnReview.setAttribute('aria-pressed', String(mark === 'review'));
  }

  function renderNav() {
    el.btnPrev.disabled = state.index === 0;
    el.btnNext.textContent = state.index === total() - 1 ? 'Finish ✓' : 'Next →';
  }

  function renderDeckList() {
    el.deckList.textContent = '';
    state.order.forEach(function (id, i) {
      var mark = state.marks[id] || 'none';
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.status = mark;
      b.dataset.index = String(i);
      if (i === state.index) b.setAttribute('aria-current', 'true');
      b.setAttribute('aria-label', (i + 1) + '. ' + BY_ID[id].pt + ' – ' + STATUS_TEXT[mark]);
      var num = document.createElement('span');
      num.className = 'chip-num';
      num.textContent = String(i + 1);
      var word = document.createElement('span');
      word.className = 'chip-word';
      word.textContent = BY_ID[id].pt;
      b.appendChild(num);
      b.appendChild(word);
      if (STATUS_ICON[mark]) {
        var icon = document.createElement('span');
        icon.className = 'chip-icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = STATUS_ICON[mark];
        b.appendChild(icon);
      }
      li.appendChild(b);
      el.deckList.appendChild(li);
    });
  }

  function words(ids) {
    return ids.map(function (id) { return BY_ID[id].pt; }).join(', ');
  }

  function renderSummary() {
    var known = [], review = [], unmarked = [];
    state.order.forEach(function (id) {
      var m = state.marks[id];
      (m === 'known' ? known : m === 'review' ? review : unmarked).push(id);
    });
    el.countKnown.textContent = String(known.length);
    el.countReview.textContent = String(review.length);
    el.countUnmarked.textContent = String(unmarked.length);
    el.unmarkedLine.hidden = unmarked.length === 0;
    el.summaryTitle.textContent = state.reviewRound ? 'Review round complete' : 'Round complete';
    // The medal line already says "N of M known", so only review rounds need a sentence here.
    el.summaryLede.textContent = state.reviewRound
      ? 'You reviewed ' + total() + (total() === 1 ? ' card.' : ' cards.')
      : '';
    el.summaryLede.hidden = !el.summaryLede.textContent;
    el.reviewRoundBtn.hidden = review.length === 0;
    el.reviewRoundBtn.textContent = '↻ Review ' + review.length + (review.length === 1 ? ' to-review card' : ' to-review cards');
    renderMedal(known.length, total());
    el.listKnownWrap.hidden = known.length === 0;
    el.listReviewWrap.hidden = review.length === 0;
    el.listKnown.textContent = words(known);
    el.listReview.textContent = words(review);
  }

  function dateLabel(dateStr) {
    var n = Schedule.daysBetween(Schedule.today(), dateStr);
    if (n === 1) return 'tomorrow';
    if (n < 7) return 'in ' + n + ' days';
    var p = dateStr.split('-');
    return 'on ' + new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]))
      .toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  }

  function pastLabel(dateStr) {
    var n = Schedule.daysBetween(dateStr, Schedule.today());
    if (n <= 0) return 'today';
    if (n === 1) return 'yesterday';
    var p = dateStr.split('-');
    return 'on ' + new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]))
      .toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  }

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  function renderDue() {
    var t = Schedule.today();
    var n = ORIGINAL_ORDER.length;
    var due = Schedule.dueIds(ORIGINAL_ORDER, state.records, t).length;
    var next = Schedule.nextDue(ORIGINAL_ORDER, state.records, t);
    el.countDue.textContent = String(due);
    el.countAll.textContent = String(n);
    el.modeDue.setAttribute('aria-pressed', String(state.mode === 'due'));
    el.modeAll.setAttribute('aria-pressed', String(state.mode === 'all'));
    el.modeDue.disabled = due === 0 && state.mode !== 'due';
    el.modeDue.dataset.attention = String(due > 0);

    var text;
    if (due === 0) {
      text = 'All caught up for today.' + (next ? ' Next review ' + dateLabel(next.date) + ' (' + plural(next.count, 'card', 'cards') + ').' : '');
    } else if (due === n) {
      text = 'All ' + n + ' cards are due today.';
    } else {
      text = due + ' of ' + n + (due === 1 ? ' card is' : ' cards are') + ' due today.' +
        (next ? ' Next review ' + dateLabel(next.date) + '.' : '');
    }
    if (!state.storageOk) text += ' Progress can’t be saved in this browser.';
    el.dueNote.textContent = text;
  }

  // The medal for the round on the summary screen.
  function renderMedal(known, total) {
    var block = el.medalBlock;
    // Review rounds have no medal, so the numbers take the whole row.
    block.hidden = state.reviewRound;
    el.summaryResult.classList.toggle('no-medal', state.reviewRound);
    if (state.reviewRound) {
      block.dataset.tier = 'review';
      el.medalUse.setAttribute('href', '#medal-none');
      el.medalTitle.textContent = '';
      el.medalHint.textContent = 'Review rounds are practice, so they don’t earn medals.';
      return;
    }
    var tier = Medals.tierFor(known, total);
    var next = Medals.nextTier(tier);
    block.dataset.tier = tier || 'none';
    el.medalUse.setAttribute('href', '#medal-' + (tier || 'none'));
    el.medalTitle.textContent = tier ? cap(tier) + ' medal!' : 'No medal this time';
    el.medalHint.textContent = known + ' of ' + total + ' known.' +
      (next ? ' Know ' + Medals.needed(next, total) + ' for ' + next + '.' : (known === total ? ' A perfect round!' : ''));
  }

  // The collection of medals earned so far.
  function renderMedals() {
    Medals.TIERS.forEach(function (tier) {
      var n = state.medals.counts[tier];
      var slot = $('slot-' + tier);
      $('count-' + tier).textContent = String(n);
      slot.classList.toggle('locked', n === 0);
      slot.setAttribute('aria-label', cap(tier) + ' medals: ' + n);
    });
    var last = state.medals.recent[0];
    el.medalLatest.textContent = last
      ? 'Latest: ' + last.tier + ' medal, ' + last.known + '/' + last.total + ' known, ' + pastLabel(last.date) + '.'
      : 'Finish a round to earn your first medal.';
  }

  function render() {
    renderDue();
    renderMedals();
    var summary = state.view === 'summary';
    el.studyView.hidden = summary;
    el.summaryView.hidden = !summary;
    renderProgress();
    if (summary) {
      renderSummary();
    } else {
      renderCard();
      renderMarks();
      renderNav();
      renderDeckList();
    }
  }

  // ---- Actions -------------------------------------------------------------
  function flip() {
    if (state.view !== 'study') return;
    state.flipped = !state.flipped;
    renderCard();
  }

  function goTo(i) {
    if (i < 0 || i >= total()) return;
    snapToFront();
    state.index = i;
    render();
    playEnter();
  }

  function next() {
    if (state.view !== 'study') return;
    if (state.index === total() - 1) {
      awardMedal();
      state.view = 'summary';
      snapToFront();
      render();
      window.scrollTo(0, 0); // the study page may be scrolled down; show the medal first
      el.summaryTitle.focus({ preventScroll: true });
    } else {
      goTo(state.index + 1);
    }
  }

  // Finishing a regular round earns a medal. Finishing the same round again (after going
  // back and changing a mark) replaces that round's medal rather than adding another.
  function awardMedal() {
    if (state.reviewRound) return;
    var known = state.order.filter(function (id) { return state.marks[id] === 'known'; }).length;
    state.medals = Medals.record(state.medals, {
      id: state.roundId,
      tier: Medals.tierFor(known, total()),
      known: known,
      total: total(),
      date: Schedule.today()
    });
    if (!Medals.save(state.medals)) state.storageOk = false;
  }

  function prev() {
    if (state.view === 'study') goTo(state.index - 1);
  }

  function mark(status) {
    if (state.view !== 'study') return;
    var id = state.order[state.index];
    // Work from the record as it was before this round, so changing your mind
    // (known -> to review) never counts twice.
    if (!state.base[id]) state.base[id] = Schedule.copy(state.records[id]);
    state.records[id] = Schedule.apply(state.base[id], status, Schedule.today());
    state.marks[id] = status;
    state.storageOk = Schedule.save(state.records);
    renderMarks();
    renderDeckList();
    renderDue();
  }

  // Begin a fresh session: the cards due today (most urgent first), or all cards.
  // If nothing is due, practise all cards instead.
  function startSession(mode) {
    var ids = mode === 'due' ? Schedule.dueIds(ORIGINAL_ORDER, state.records, Schedule.today()) : [];
    if (ids.length === 0) { mode = 'all'; ids = ORIGINAL_ORDER.slice(); }
    state.mode = mode;
    state.sessionDeck = ids.slice();
    state.order = ids.slice();
    state.index = 0;
    state.marks = {};
    state.base = {};
    state.reviewRound = false;
    state.roundId = newRoundId();
    state.view = 'study';
    snapToFront();
  }

  function newRoundId() { return Date.now() + '-' + (++roundCounter); }

  function switchMode(mode) {
    startSession(mode);
    render();
    playEnter();
    toast(state.mode === 'due' ? 'Studying cards due today' : 'Studying all cards');
  }

  // ---- Theme: Auto (follow the system) -> Light -> Dark -----------------------
  var themePref = Theme.read();

  function renderTheme() {
    var icon = themePref === 'auto' ? 'auto' : themePref === 'light' ? 'sun' : 'moon';
    var nextPref = Theme.next(themePref);
    el.themeUse.setAttribute('href', '#icon-' + icon);
    el.themeLabel.textContent = Theme.LABEL[themePref];
    var label = 'Theme: ' + Theme.LABEL[themePref] + (themePref === 'auto' ? ', follows your device' : '') +
      '. Switch to ' + Theme.LABEL[nextPref] + '.';
    el.theme.setAttribute('aria-label', label);
    el.theme.title = label;
  }

  function cycleTheme() {
    themePref = Theme.next(themePref);
    Theme.apply(themePref);
    Theme.write(themePref);
    renderTheme();
    toast('Theme: ' + Theme.LABEL[themePref] + (themePref === 'auto' ? ' (follows your device)' : ''));
  }

  function resetProgress() {
    if (!window.confirm('Erase all saved progress and medals? Every card will be due again today.')) return;
    var t = Schedule.today();
    ORIGINAL_ORDER.forEach(function (id) { state.records[id] = Schedule.fresh(t); });
    state.medals = Medals.empty();
    state.storageOk = Schedule.save(state.records) && Medals.save(state.medals);
    switchMode('due');
    toast('Saved progress erased');
  }

  function doShuffle() {
    state.order = shuffled(state.order);
    state.index = 0;
    state.view = 'study';
    snapToFront();
    render();
    playEnter();
    toast('Deck shuffled');
  }

  // New round with only the cards currently marked 'to review'; they start unmarked.
  function startReviewRound() {
    var ids = state.order.filter(function (id) { return state.marks[id] === 'review'; });
    if (ids.length === 0) return;
    ids.forEach(function (id) { delete state.marks[id]; });
    state.base = {};
    state.order = ids;
    state.index = 0;
    state.reviewRound = true;
    state.view = 'study';
    snapToFront();
    render();
    playEnter();
    toast('Review round: ' + ids.length + (ids.length === 1 ? ' card' : ' cards'));
  }

  function doRestart() {
    state.reviewRound = false;
    state.order = state.sessionDeck.slice();
    state.index = 0;
    state.marks = {};
    state.base = {};
    state.roundId = newRoundId(); // starting over is a new attempt
    state.view = 'study';
    snapToFront();
    render();
    playEnter();
    toast('Started over');
  }

  function backToCards() {
    state.view = 'study';
    state.index = 0;
    snapToFront();
    render();
    playEnter();
  }

  function speak() {
    if (!('speechSynthesis' in window)) return;
    var u = new SpeechSynthesisUtterance(currentCard().pt);
    u.lang = 'pt-PT';
    var voices = window.speechSynthesis.getVoices();
    var v = voices.filter(function (x) { return x.lang && x.lang.toLowerCase().indexOf('pt') === 0; })[0];
    if (v) u.voice = v;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }

  // ---- Wiring --------------------------------------------------------------
  el.card.addEventListener('click', flip);
  el.btnKnown.addEventListener('click', function () { mark('known'); });
  el.btnReview.addEventListener('click', function () { mark('review'); });
  el.btnNext.addEventListener('click', next);
  el.btnPrev.addEventListener('click', prev);
  el.shuffle.addEventListener('click', doShuffle);
  el.restart.addEventListener('click', doRestart);
  el.summaryRestart.addEventListener('click', doRestart);
  el.backToCards.addEventListener('click', backToCards);
  el.reviewRoundBtn.addEventListener('click', startReviewRound);
  el.modeDue.addEventListener('click', function () { switchMode('due'); });
  el.modeAll.addEventListener('click', function () { switchMode('all'); });
  el.resetProgress.addEventListener('click', resetProgress);
  el.theme.addEventListener('click', cycleTheme);
  // A tab left open overnight: refresh the "due today" numbers when you come back to it.
  document.addEventListener('visibilitychange', function () { if (!document.hidden) renderDue(); });
  el.deckList.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-index]');
    if (b) goTo(Number(b.dataset.index));
  });

  if ('speechSynthesis' in window) {
    el.speak.hidden = false;
    el.speak.addEventListener('click', speak);
  }

  // Keyboard: ← / → move, K = known, R = to review. Space/Enter flip the focused card.
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var key = e.key.toLowerCase();
    if (key === 'arrowright') { e.preventDefault(); next(); }
    else if (key === 'arrowleft') { e.preventDefault(); prev(); }
    else if (key === 'k') mark('known');
    else if (key === 'r') mark('review');
  });

  renderTheme();
  startSession('due');
  render();
})();
