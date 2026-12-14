// Mitra, live: a working replica of Mitra's chat for the portfolio.
// Pick a request or type one. Mitra thinks, ticks off its to-dos and writes artifacts into the panel.
// The data model and scripts stay locked until a stakeholder approves, just like the real product.
(function () {
  var roots = document.querySelectorAll('.ml');
  if (!roots.length) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = still ? 0.15 : 1;

  var I = {
    check: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.2l2.4 2.4 4.6-5"/></svg>',
    dot: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/></svg>',
    run: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke-dasharray="4 3"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    db: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/></svg>',
    flow: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M6 8.5v3a4 4 0 0 0 4 4h5.5"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z"/></svg>',
    code: '<svg viewBox="0 0 24 24"><path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/></svg>',
    box: '<svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>',
    test: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  var ARTS = [
    { id: 'req', name: 'Requirements Document', type: 'DOC', icon: 'doc', file: 'requirements_v1_83600377.docx', phase: 1,
      preview: ['1. Purpose', 'One place to run {topic}, from request to done.', '2. Current process', 'Done by hand today, across email and spreadsheets.', '3. Scope', 'Catalog items, an approval workflow, SLA timers and a dashboard.', '4. Roles', 'Requester, manager, fulfiller, business stakeholder.'] },
    { id: 'dm', name: 'Data Model', type: 'XML', icon: 'db', file: 'data_model_83600377.xml', phase: 2,
      preview: ['Tables', 'x_acme_request, x_acme_task, x_acme_asset', 'Key fields', 'requested_for, due_date, state, assignment_group', 'Relationships', 'One request has many tasks.'] },
    { id: 'wf', name: 'Workflow Diagram', type: 'JSON', icon: 'flow', file: 'workflow_intake_83600377.json', phase: 2,
      preview: ['Flow', 'Submitted, manager approval, fulfilment tasks in parallel, closed.', 'Timers', 'SLA of 2 business days per task, warning at 75%.'] },
    { id: 'rm', name: 'Role Matrix', type: 'XML', icon: 'shield', file: 'acl_role_matrix_83600377.xml', phase: 2,
      preview: ['Requester', 'Create and read their own requests.', 'Fulfiller', 'Update tasks in their group.', 'Admin', 'Everything, with audit.'] },
    { id: 'sl', name: 'Script Library', type: 'JSON', icon: 'code', file: 'script_library_83600377.json', phase: 2,
      preview: ['Business rules', 'Set due dates from the SLA definition.', 'Script includes', 'AssignmentHelper, NotificationHelper.'] },
    { id: 'es', name: 'Executive Summary', type: 'WORD', icon: 'doc', file: 'executive_summary_83600377.docx', phase: 4 },
    { id: 'rfp', name: 'RFP Package', type: 'DOC', icon: 'box', file: 'rfp_package_83600377.docx', phase: 4 },
    { id: 'ts', name: 'Test Script', type: 'DOC', icon: 'test', file: 'test_script_83600377.docx', phase: 3 },
    { id: 'dc', name: 'Deployment Checklist', type: 'DOC', icon: 'list', file: 'deployment_checklist_83600377.docx', phase: 5 }
  ];
  var PHASES = ['Define', 'Design and develop', 'Test', 'Document', 'Deploy'];

  var PRESETS = {
    onboard: { title: 'Employee onboarding app', topic: 'employee onboarding',
      ask: 'I want to build a scoped app for employee onboarding',
      intro: "I'll plan your employee onboarding app: HR service scope, catalog workflows, SLA timers and a requirements pack for review." },
    laptop: { title: 'Laptop requests', topic: 'laptop requests',
      ask: 'Automate laptop requests with manager approval',
      intro: "I'll plan laptop requests end to end: a catalog item, manager approval, fulfilment tasks for IT and a requirements pack for review." },
    vendor: { title: 'Vendor contracts', topic: 'vendor contracts',
      ask: 'Track vendor contracts and renewal dates',
      intro: "I'll plan a contract tracker: one record per vendor contract, renewal reminders, owner approvals and a requirements pack for review." }
  };

  roots.forEach(function (root) { setup(root); });

  function setup(root) {
    var $ = function (s) { return root.querySelector(s); };
    var thread = $('.ml__thread'), form = $('.ml__composer'), input = $('.ml__input');
    var title = $('.ml__title'), arts = $('.ml__arts'), status = $('.ml__status');
    var panel = $('.ml__panel'), countEl = root.querySelectorAll('.ml__count');
    var busy = false, phase = 1, ctx = null, step = 'start', reqVersion = 1, timers = [];

    function wait(ms) { return new Promise(function (r) { timers.push(setTimeout(r, ms * T)); }); }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function scroll() { thread.scrollTo({ top: thread.scrollHeight, behavior: still ? 'auto' : 'smooth' }); }
    function setBusy(b) { busy = b; root.classList.toggle('is-busy', b); form.querySelector('button[type=submit]').disabled = b; }

    // ---------- theme
    root.querySelectorAll('[data-ml-theme]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-ml-theme');
        if (t === 'toggle') t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', t);
        root.querySelectorAll('.ml__seg button').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-ml-theme') === t ? 'true' : 'false'); });
      });
    });

    // ---------- panel tabs and mobile sheet
    root.querySelectorAll('[data-ml-tab]').forEach(function (b) {
      b.addEventListener('click', function () { tab(b.getAttribute('data-ml-tab')); });
    });
    function tab(name) {
      root.querySelectorAll('[data-ml-tab]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-ml-tab') === name ? 'true' : 'false'); });
      arts.hidden = name !== 'arts'; status.hidden = name !== 'status';
      closePreview();
    }
    root.querySelectorAll('[data-ml-sheet]').forEach(function (b) {
      b.addEventListener('click', function () { root.classList.toggle('is-sheet', b.getAttribute('data-ml-sheet') === 'open'); });
    });

    // ---------- artifacts
    function renderArts() {
      arts.innerHTML = '';
      var shown = ARTS.filter(function (a) { return a.shown; });
      if (!shown.length) {
        arts.appendChild(el('p', 'ml__empty', 'Artifacts appear here as Mitra writes them.'));
      }
      shown.forEach(function (a) {
        var locked = a.phase > phase;
        var b = el('button', 'ml__art' + (locked ? ' is-locked' : '') + (a.fresh ? ' is-new' : ''));
        b.type = 'button';
        b.innerHTML = '<span class="ml__art-ic">' + (locked ? I.lock : I[a.icon]) + '</span><span class="ml__art-tx"><b>' + a.name + '</b><span class="ml__tag">' + a.type + '</span><code>' + (locked ? (a.phase === 2 ? 'Unlocks after approval' : 'Phase ' + a.phase + ', ' + PHASES[a.phase - 1]) : a.file) + '</code></span>';
        b.addEventListener('click', function () { if (locked) { b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake'); } else preview(a); });
        arts.appendChild(b);
        a.fresh = false;
      });
      var n = ARTS.filter(function (a) { return a.shown && a.phase <= phase; }).length;
      countEl.forEach(function (c) { c.textContent = n; });
    }
    function preview(a) {
      closePreview();
      var p = el('div', 'ml__prev');
      var lines = (a.preview || ['Ready to open, download or share.']).map(function (l, i) {
        return i % 2 === 0 && a.preview ? '<h6>' + l + '</h6>' : '<p>' + l.replace('{topic}', ctx ? ctx.topic : 'this request') + '</p>';
      }).join('');
      p.innerHTML = '<div class="ml__prev-head"><span class="ml__tag">' + a.type + '</span><b>' + a.name + '</b><button type="button" class="ml__x" aria-label="Close preview">' + I.x + '</button></div><code>' + a.file + '</code><div class="ml__prev-body">' + lines + '</div>';
      p.querySelector('.ml__x').addEventListener('click', closePreview);
      panel.appendChild(p);
    }
    function closePreview() { var p = panel.querySelector('.ml__prev'); if (p) p.remove(); }

    function renderStatus() {
      status.innerHTML = PHASES.map(function (n, i) {
        var k = i + 1, st = k < phase ? 'done' : k === phase ? 'cur' : 'todo';
        var note = k === 1 && phase === 1 ? 'Needs stakeholder approval to finish' : k === 2 && phase === 1 ? 'Locked until requirements are approved' : k === phase ? 'In progress' : k < phase ? 'Approved' : 'Not started';
        return '<div class="ml__ph is-' + st + '"><span class="ml__ph-ic">' + (st === 'done' ? I.check : st === 'cur' ? I.run : I.lock) + '</span><span><b>Phase ' + k + ', ' + n + '</b><small>' + note + '</small></span></div>';
      }).join('');
    }

    // ---------- chat pieces
    function userMsg(text) {
      var m = el('div', 'ml__me'); m.textContent = text; thread.appendChild(m); scroll();
    }
    function aiCard() { var c = el('div', 'ml__ai'); thread.appendChild(c); scroll(); return c; }
    async function think(card, secs) {
      var t = el('div', 'ml__think', I.bulb + '<span class="ml__shimmer">Thinking</span>');
      card.appendChild(t); scroll();
      var start = Date.now();
      await wait(secs * 1000);
      var s = Math.max(1, Math.round((Date.now() - start) / 1000));
      t.innerHTML = I.bulb + '<span>Thought for ' + s + 's</span>';
    }
    async function say(card, html, cls) {
      var p = el('p', cls || ''); card.appendChild(p);
      if (still) { p.innerHTML = html; scroll(); return; }
      var words = html.split(/(\s+)/), out = '';
      for (var i = 0; i < words.length; i++) {
        out += words[i]; p.innerHTML = out;
        if (i % 4 === 0) { scroll(); await wait(34); }
      }
      p.innerHTML = html; scroll();
    }
    async function todos(card, items, onDone) {
      var box = el('div', 'ml__todo');
      box.innerHTML = '<div class="ml__todo-h">' + I.list + '<span>To-dos</span><em>0/' + items.length + '</em></div>';
      var rows = items.map(function (t) { var r = el('div', 'ml__td', I.dot + '<span>' + t + '</span>'); box.appendChild(r); return r; });
      card.appendChild(box); scroll();
      for (var i = 0; i < rows.length; i++) {
        rows[i].classList.add('is-run'); rows[i].firstChild.outerHTML = I.run;
        await wait(620);
        rows[i].classList.remove('is-run'); rows[i].classList.add('is-done');
        rows[i].querySelector('svg').outerHTML = I.check;
        box.querySelector('em').textContent = (i + 1) + '/' + items.length;
        if (onDone) onDone(i);
      }
    }
    function picks(card, list) {
      var w = el('div', 'ml__picks', '<small>Pick one</small>');
      list.forEach(function (p) {
        var b = el('button', 'ml__pick', I.spark + '<span>' + p[0] + '</span>'); b.type = 'button';
        b.addEventListener('click', function () { if (busy) return; w.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); b.classList.add('is-on'); p[1](); });
        w.appendChild(b);
      });
      card.appendChild(w); scroll();
    }
    function event(html) { var e = el('div', 'ml__event', I.bell + '<span>' + html + '</span>'); thread.appendChild(e); scroll(); }

    // ---------- the story
    async function start(text, key) {
      if (busy) return;
      ctx = PRESETS[key] || { title: text.length > 34 ? text.slice(0, 32) + '…' : text, topic: 'this request', ask: text,
        intro: "I'll plan this as a scoped ServiceNow app: scope, catalog workflows, SLA timers and a requirements pack for review." };
      var w = $('.ml__welcome'); if (w) w.remove();
      setBusy(true);
      title.textContent = ctx.title;
      userMsg(ctx.ask);
      var c = aiCard();
      await think(c, 2.2);
      await say(c, ctx.intro);
      await todos(c, ['Read the request and map it to ServiceNow modules', 'Draft user stories and catalog items', 'Plan the approval workflow and SLA timers', 'Sketch tables, forms and assignment rules', 'List the tests and dashboard widgets', 'Package the requirements for review'], function (i) {
        if (i === 5) { ARTS.forEach(function (a) { a.shown = true; a.fresh = a.id === 'req'; }); renderArts(); renderStatus(); }
      });
      await say(c, "We're in <b>Phase 1, Define</b>. Requirements come before solution design.");
      await say(c, "I wrote the <b>Requirements Document</b> only. The data model, workflow, role matrix and scripts unlock in <b>Phase 2</b>, after a business stakeholder approves the requirements.");
      step = 'define';
      picks(c, [['Continue discovery questions', discover], ['Send for stakeholder approval', approve], ['Show phase status', showStatus]]);
      setBusy(false);
    }
    async function discover() {
      setBusy(true);
      userMsg('Continue discovery questions');
      var c = aiCard();
      await think(c, 1.2);
      await say(c, 'Next question: what happens today when this starts? Walk me through who does what by hand, right now.');
      step = 'answer';
      var q = el('div', 'ml__quick');
      ['HR emails IT and facilities', 'Managers chase it in spreadsheets'].forEach(function (t) {
        var b = el('button', 'ml__chip'); b.type = 'button'; b.textContent = t;
        b.addEventListener('click', function () { if (!busy) { q.remove(); answer(t); } });
        q.appendChild(b);
      });
      c.appendChild(q);
      input.placeholder = 'Answer Mitra…';
      setBusy(false); scroll();
    }
    async function answer(text) {
      setBusy(true);
      var q = thread.querySelector('.ml__quick'); if (q) q.remove();
      userMsg(text);
      var c = aiCard();
      await think(c, 1.4);
      reqVersion++;
      var r = ARTS[0]; r.file = 'requirements_v' + reqVersion + '_83600377.docx'; r.fresh = true; renderArts();
      await say(c, "That's the gap to close: several teams, no shared record. I added it to the requirements as the current process. <b>Requirements Document</b> is now v" + reqVersion + '.');
      step = 'define'; input.placeholder = 'Plan the workflow, architecture, or implementation approach…';
      picks(c, [['Send for stakeholder approval', approve], ['Show phase status', showStatus]]);
      setBusy(false);
    }
    async function approve() {
      setBusy(true);
      userMsg('Send for stakeholder approval');
      var c = aiCard();
      await think(c, 1);
      await say(c, "Sent to <b>Priya Nair</b>, Business Stakeholder. I'll start Phase 2 as soon as she approves.");
      await wait(2200);
      event('<b>Priya Nair</b> approved the requirements. Just now.');
      phase = 2; renderStatus(); renderArts();
      var c2 = aiCard();
      await think(c2, 1.2);
      await say(c2, '<b>Phase 2, Design and develop</b> is open. Writing the solution now.');
      var order = ['dm', 'wf', 'rm', 'sl'];
      ARTS.forEach(function (a) { if (order.indexOf(a.id) > -1) a.unlocking = true; });
      phase = 1.5; renderArts(); // keep phase 2 artifacts locked until each is written
      await todos(c2, ['Design the data model', 'Draw the approval workflow', 'Build the role matrix', 'Write the script library'], function (i) {
        var a = ARTS.filter(function (x) { return x.id === order[i]; })[0];
        a.phase = 1.5; a.fresh = true; renderArts();
      });
      phase = 2; ARTS.forEach(function (a) { if (order.indexOf(a.id) > -1) a.phase = 2; }); renderArts(); renderStatus();
      await say(c2, 'Four artifacts are ready to open, download or share. Testing, documents and deployment follow in Phases 3 to 5.');
      step = 'built';
      picks(c2, [['Show phase status', showStatus], ['Start over', reset]]);
      setBusy(false);
    }
    async function showStatus() {
      setBusy(true);
      userMsg('Show phase status');
      tab('status');
      root.classList.add('is-sheet');
      var c = aiCard();
      await think(c, 0.8);
      await say(c, phase >= 2 ? "We're in <b>Phase 2</b>. Phase 1 is approved. Test, document and deploy are still ahead, in that order." : "We're in <b>Phase 1</b>. Phase 2 stays locked until a business stakeholder approves the requirements.");
      picks(c, phase >= 2 ? [['Start over', reset]] : [['Continue discovery questions', discover], ['Send for stakeholder approval', approve]]);
      setBusy(false);
    }
    function reset() {
      timers.forEach(clearTimeout); timers = [];
      phase = 1; step = 'start'; reqVersion = 1; ctx = null;
      ARTS.forEach(function (a) { a.shown = false; a.fresh = false; a.unlocking = false; });
      ARTS[0].file = 'requirements_v1_83600377.docx';
      ARTS[1].phase = ARTS[2].phase = ARTS[3].phase = ARTS[4].phase = 2;
      thread.innerHTML = '';
      thread.appendChild(welcome());
      title.textContent = 'New chat';
      input.placeholder = 'Describe what you want to build…';
      root.classList.remove('is-sheet');
      tab('arts'); renderArts(); renderStatus(); setBusy(false);
    }
    function welcome() {
      var w = el('div', 'ml__welcome');
      w.innerHTML = '<div class="ml__logo ml__logo--lg" aria-hidden="true"></div><h4>What do you want to build, Sam?</h4><p>Describe it in plain words. Mitra asks what a good architect would, then writes the plan.</p>';
      var g = el('div', 'ml__sugs');
      Object.keys(PRESETS).forEach(function (k) {
        var b = el('button', 'ml__sug', I.spark + '<span>' + PRESETS[k].ask + '</span>'); b.type = 'button';
        b.addEventListener('click', function () { start(PRESETS[k].ask, k); });
        g.appendChild(b);
      });
      w.appendChild(g);
      return w;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = input.value.trim();
      if (!t || busy) return;
      input.value = '';
      if (step === 'start') start(t);
      else if (step === 'answer') answer(t);
      else {
        (async function () {
          setBusy(true); userMsg(t);
          var c = aiCard(); await think(c, 1.2);
          if (phase < 2) {
            reqVersion++; ARTS[0].file = 'requirements_v' + reqVersion + '_83600377.docx'; ARTS[0].fresh = true; renderArts();
            await say(c, 'Noted. I added that to the <b>Requirements Document</b>, now v' + reqVersion + '. Solution work still waits for approval.');
            picks(c, [['Send for stakeholder approval', approve], ['Show phase status', showStatus]]);
          } else {
            await say(c, "Noted for Phase 3. I'll turn it into test cases once the build is done.");
            picks(c, [['Show phase status', showStatus], ['Start over', reset]]);
          }
          setBusy(false);
        })();
      }
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); }
    });
    root.querySelectorAll('[data-ml-reset]').forEach(function (b) { b.addEventListener('click', reset); });

    reset();
    root.classList.add('is-ready');
  }
})();
