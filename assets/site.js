// Interactions for Zoe (Xiaojin) Lan's portfolio. No libraries, no build step.
{
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover)');

  // The name moves into the header once the large one is out of sight.
  const me = $('#me');
  if (me) new IntersectionObserver(([e]) => $('.top').classList.toggle('past', !e.isIntersecting), { rootMargin: '-60px 0px 0px' }).observe(me);

  // Pictures zoom towards the pointer.
  const ZOOM = 1.8;
  for (const box of $$('.zoom')) {
    const pan = $('.pan', box);
    const frame = pan.parentElement;
    box.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = box.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      const w = Math.max(0, Math.max(pan.scrollWidth, pan.offsetWidth) * ZOOM - frame.clientWidth);
      const h = Math.max(0, pan.offsetHeight * ZOOM - frame.clientHeight);
      pan.style.transform = `translate(${-w * x}px, ${-h * y}px) scale(${ZOOM})`;
    });
    box.addEventListener('pointerleave', () => { pan.style.transform = ''; });
  }

  // Project windows and enlarged pictures.
  const show = (id) => {
    for (const d of $$('dialog[open]')) d.close();
    $('#' + id).showModal();
  };
  for (const b of $$('[data-open]')) b.addEventListener('click', () => show(b.dataset.open));
  for (const b of $$('[data-go]')) b.addEventListener('click', () => show(b.dataset.go));
  for (const b of $$('[data-close]')) b.addEventListener('click', () => b.closest('dialog').close());
  for (const d of $$('dialog')) d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  for (const box of $$('[data-look]')) {
    box.addEventListener('click', () => {
      const from = $('img', box), to = $('#look img');
      to.src = from.src;
      to.alt = from.alt;
      show('look');
    });
  }

  // Flow chart: point at a step to read what it does.
  for (const chart of $$('.flow')) {
    const nodes = $$('button.node', chart);
    const pick = (n) => {
      for (const o of nodes) o.setAttribute('aria-pressed', o === n);
      $('.note', chart).textContent = n.dataset.note;
    };
    for (const n of nodes) {
      n.addEventListener('click', () => pick(n));
      n.addEventListener('focus', () => pick(n));
      if (hover.matches) n.addEventListener('mouseenter', () => pick(n));
    }
  }

  // All projects: filter, and preview beside the list.
  const list = $('#list');
  if (list) {
    const items = $$('li', list);
    const wide = matchMedia('(min-width: 861px)');
    const fit = () => {
      const on = $('li.on .panel', list);
      list.style.minHeight = wide.matches && on ? Math.max(on.offsetHeight, 560) + 'px' : '';
    };
    const pick = (li) => {
      if (li.classList.contains('on')) return;
      for (const o of items) {
        o.classList.toggle('on', o === li);
        $('.row', o).setAttribute('aria-expanded', o === li);
      }
      fit();
    };
    for (const li of items) {
      const row = $('.row', li);
      row.setAttribute('aria-expanded', li.classList.contains('on'));
      row.addEventListener('click', () => pick(li));
      if (hover.matches) row.addEventListener('mouseenter', () => { if (wide.matches) pick(li); });
    }
    const chips = $$('.chip');
    const has = (li, f) => f === 'all' || li.dataset.t.split(' ').includes(f);
    for (const c of chips) {
      c.append(' ' + items.filter((li) => has(li, c.dataset.f)).length);
      c.addEventListener('click', () => {
        for (const o of chips) o.setAttribute('aria-pressed', o === c);
        for (const li of items) li.hidden = !has(li, c.dataset.f);
        const on = $('li.on', list);
        if (!on || on.hidden) pick(items.find((li) => !li.hidden));
      });
    }
    // A link ending in #product, #delivery, #engineering or #demos opens that filter.
    const fromLink = () => {
      const c = chips.find((o) => o.dataset.f !== 'all' && '#' + o.dataset.f === location.hash);
      if (!c) return;
      c.click();
      $('#projects').scrollIntoView({ behavior: 'instant' });
    };
    addEventListener('hashchange', fromLink);
    addEventListener('load', fromLink);
    addEventListener('resize', fit);
    addEventListener('load', fit);
    fit();
  }

  // Bars fill once when the section comes into view.
  const steps = $('#steps');
  if (steps && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { steps.classList.add('seen'); seen.disconnect(); }
    }, { threshold: 0.3 });
    seen.observe(steps);
  }

  // Copy the email address.
  const copy = $('#copy');
  if (copy) {
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('zoe_lan7@outlook.com');
        copy.textContent = 'Copied';
      } catch {
        copy.textContent = 'Select it above';
      }
      setTimeout(() => { copy.textContent = 'Copy email'; }, 2000);
    });
  }

  // Case study: pick an email and watch where it goes.
  const demo = $('#demo');
  if (demo) {
    const MAILS = [
      { human: false,
        steps: ['Hide personal data', 'Classify the question', 'Check what AI may do', 'Draft with sources', 'Analyst approves'],
        notes: ['Nothing personal in this one, so it passes straight through.', 'Matched to one of 135 enquiry scenarios.', 'A knowledge question. AI may draft it.', 'The reply cites the approved dealing manual.', 'An analyst reads the draft before it leaves.'],
        title: 'AI drafts, analyst approves', body: 'The answer is already in an approved policy document, so AI can write the first draft in about 8 seconds.' },
      { human: false,
        steps: ['Hide personal data', 'Classify the question', 'Check what AI may do', 'Analyst adds the facts', 'Analyst approves'],
        notes: ['The account number is masked before any model sees it.', 'Matched to subscription order status.', 'AI may draft, but it cannot see the fund system.', 'The analyst confirms the order status. AI may state only those facts.', 'An analyst reads the draft before it leaves.'],
        title: 'AI drafts from confirmed facts', body: 'AI has no access to the fund system, so a person supplies the order status and approves the reply.' },
      { human: true,
        steps: ['Hide personal data', 'Classify the question', 'Check what AI may do', 'Send to Complaints', 'Second person reviews'],
        notes: ['Personal details are masked first.', 'The intent is a complaint, whatever the topic.', 'Complaints belong to people, always.', 'The Complaints team takes over the case.', 'A second reviewer checks the answer.'],
        title: 'A person takes over', body: 'AI writes only a short holding reply. The Complaints team answers, and a second reviewer signs it off.' },
    ];
    const asks = $$('.ask button', demo), track = $('.track', demo), box = $('.say-box', demo);
    let timers = [];
    const draw = (m, step) => {
      const done = step >= 5;
      track.replaceChildren(...m.steps.map((label, i) => {
        const li = document.createElement('li');
        li.textContent = label;
        if (i < step) li.classList.add('done');
        if (i === step) li.classList.add('now');
        if (m.human && i >= 3) li.classList.add('hand');
        return li;
      }));
      box.className = 'say-box' + (done ? (m.human ? ' human' : ' ai') : '');
      $('b', box).textContent = done ? m.title : m.steps[step];
      $('span', box).textContent = done ? m.body : m.notes[step];
    };
    const run = (i) => {
      timers.forEach(clearTimeout);
      timers = [];
      asks.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      if (still.matches) return draw(MAILS[i], 5);
      draw(MAILS[i], 0);
      for (let k = 1; k <= 5; k++) timers.push(setTimeout(() => draw(MAILS[i], k), k * 900));
    };
    asks.forEach((b, i) => b.addEventListener('click', () => run(i)));
  }

  // Case study: two-way switches.
  const pair = (id, apply) => {
    const buttons = $$('#' + id + ' .chip');
    buttons.forEach((b, i) => b.addEventListener('click', () => {
      buttons.forEach((o) => o.setAttribute('aria-pressed', o === b));
      apply(i);
    }));
  };
  if ($('#grid')) {
    const cells = $$('#grid i'), key = $$('#key span');
    pair('by', (i) => {
      const ai = i ? 111 : 95; // 82% of 135 squares, or 95 scenarios
      cells.forEach((c, k) => {
        c.style.transitionDelay = still.matches || k < 95 ? '0s' : (k - 95) * 0.03 + 's';
        c.classList.toggle('ai', k < ai);
      });
      key[0].textContent = i ? 'AI may draft about 82% of tickets' : 'AI may draft 95 scenarios';
      key[1].textContent = i ? 'People handle about 18%' : 'People only: 40';
    });
  }
  if ($('#tests')) {
    const SETS = [
      { rows: [['Sent correctly to AI or a person', '97.0%', 97, 0], ['Draft paragraphs with a source', '97.3%', 97.3, 0], ['Human-only requests sent to AI', '0 of 40', 0, 0]],
        lesson: 'Strong numbers, but on questions that look like the training data. So I also ran a harder test.' },
      { rows: [['Right scenario on the first try', '57.4%', 57.4, 1], ['Unsafe routes, first run', '9 of 44', 20.5, 1], ['Unsafe routes, after analyst check', '1 of 44', 2.3, 0]],
        lesson: 'Real people phrase things in ways my data did not. That gap is why low-confidence cases go to an analyst, and why no reply leaves without a person.' },
    ];
    pair('which', (i) => {
      $$('#tests > div').forEach((d, k) => {
        const [name, value, width, weak] = SETS[i].rows[k];
        $('span', d).textContent = name;
        $('b', d).textContent = value;
        $('i', d).style.width = width + '%';
        $('i', d).classList.toggle('weak', !!weak);
      });
      $('#lesson').textContent = SETS[i].lesson;
    });
  }
}
