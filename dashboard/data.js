/* Sample data for the draft. Every number on screen is computed from these rows.
   facts says what each piece of evidence means: 1 for the address, 0 nothing, -1 against it.
   When the engine is live, api.js replaces this file. */
(() => {
  // Small seeded generator, so the sample is the same on every load.
  const rng = seed => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const first = 'maya jonas priya tomas elena omar grace felix nadia lucas ines victor amara hugo leila simon tessa rafael anika marco yara daniel sofia ivan clara nabil rosa peter hana miles'.split(' ');
  const last = 'torres lindqvist raman novak fischer haddad okafor weber petrov silva moreau chen diallo larsen karimi walsh jansen costa berg rossi mansour cole nunes sokolov meyer rahman vega hall mori grant'.split(' ');
  const company = 'northfield harborline brightloom kestrelworks oakmere tidewell ferncrest lumenbay stonebridge copperleaf quillhouse marlowe pinegate solvane westmarch redcliff bluefern ironvale clearbrook hartwell'.split(' ');

  /* Each case is one way a check can end. weight = how common it is in the sample. */
  const cases = [
    { weight: 38, action: 'send', mailbox: 'Exists', risk: [1, 3], provider: ['Google Workspace', 'Microsoft 365'], flags: [],
      reason: 'The mail server confirmed this mailbox',
      facts: [1, 1, 1], evidence: d => [['Domain', `${d} has working mail servers`], ['Random address test', 'Refused, so the server tells real mailboxes from fake ones'], ['Server reply', '250 2.1.5 OK']] },
    { weight: 17, action: 'send', mailbox: 'Exists', risk: [3, 5], provider: ['Microsoft 365', 'Security gateway'], flags: ['catch-all'],
      reason: 'Catch-all domain, but the evidence points to a real person',
      facts: [0, 1, 1, 1], evidence: d => [['Domain', `${d} accepts mail for every address`], ['Name pattern', 'first.last, the pattern used by the other known addresses here'], ['Public trace', 'Address appears on the company website'], ['Past delivery', 'No bounce reported in the last 90 days']] },
    { weight: 9, action: 'caution', mailbox: 'Not provable', risk: [8, 24], provider: ['Security gateway', 'Microsoft 365'], flags: ['catch-all'], free: true,
      reason: 'Catch-all domain with only part of the evidence',
      facts: [0, 1, 0, 0], evidence: d => [['Domain', `${d} accepts mail for every address`], ['Name pattern', 'Matches the pattern used at this company'], ['Public trace', 'None found'], ['Past delivery', 'No history yet']] },
    { weight: 6, action: 'caution', mailbox: 'Exists', risk: [4, 7], provider: ['Google Workspace'], flags: ['role'], role: true,
      reason: 'The mailbox is real, but a team shares it',
      facts: [1, 1, 0], evidence: d => [['Domain', `${d} has working mail servers`], ['Server reply', '250 2.1.5 OK'], ['Role address', 'Shared by a team, so complaints are more likely']] },
    { weight: 9, action: 'stop', mailbox: 'Does not exist', risk: [82, 93], provider: ['Security gateway', 'Microsoft 365'], flags: ['catch-all'],
      reason: 'Catch-all domain, and the evidence points to no such person',
      facts: [0, -1, 0, -1], evidence: d => [['Domain', `${d} accepts mail for every address`], ['Name pattern', 'Does not match any pattern used here'], ['Public trace', 'None found'], ['Past delivery', 'Bounced for another sender 12 days ago']] },
    { weight: 13, action: 'stop', mailbox: 'Does not exist', risk: [97, 99], provider: ['Google Workspace', 'Microsoft 365', 'Yahoo'], flags: [],
      reason: 'The mail server says there is no such mailbox',
      facts: [0, -1], evidence: d => [['Domain', `${d} has working mail servers`], ['Server reply', '550 5.1.1 The email account does not exist']] },
    { weight: 3, action: 'stop', mailbox: 'Exists', risk: [55, 65], provider: ['Google Workspace'], flags: ['full mailbox'],
      reason: 'The mailbox is real, but it is full',
      facts: [0, -1], evidence: d => [['Domain', `${d} has working mail servers`], ['Server reply', '452 4.2.2 The recipient is over quota']] },
    { weight: 3, action: 'stop', mailbox: 'Does not exist', risk: [99, 99], provider: ['No mail server'], flags: [],
      reason: 'The domain cannot receive mail',
      facts: [-1], evidence: d => [['Domain', `${d} has no mail server`]] },
  ];
  const total = cases.reduce((s, c) => s + c.weight, 0);

  function rows(seed, n) {
    const r = rng(seed), out = [], seen = new Set();
    while (out.length < n) {
      let k = r() * total, c = cases.find(x => (k -= x.weight) < 0);
      const f = first[r() * first.length | 0], l = last[r() * last.length | 0];
      const word = company[r() * company.length | 0] + ['', '-group', '-labs', '-studio', '-partners'][r() * 5 | 0];
      const domain = word + '.example';
      const local = c.role ? ['info', 'sales', 'support', 'hello', 'team'][r() * 5 | 0]
        : c.risk[0] === 82 ? f + (r() * 90 + 10 | 0) + l[0] : `${f}.${l}`;
      const email = `${local}@${domain}`;
      if (seen.has(email)) continue;
      seen.add(email);
      out.push({ email, action: c.action, mailbox: c.mailbox, risk: c.risk[0] + Math.round(r() * (c.risk[1] - c.risk[0])),
        provider: c.provider[r() * c.provider.length | 0], flags: c.flags, reason: c.reason, facts: c.facts, evidence: c.evidence(domain), charged: !c.free });
    }
    return out;
  }

  const day = n => { const d = new Date(); d.setHours(10, 20, 0, 0); d.setDate(d.getDate() - n); return d; };
  const lists = [
    { id: 'l1', name: 'SaaS founders, Nordics.csv', date: day(1), duplicates: 37, rows: rows(11, 1240) },
    { id: 'l2', name: 'Agency owners, January.csv', date: day(4), duplicates: 12, rows: rows(27, 860) },
    { id: 'l3', name: 'Webinar sign-ups.csv', date: day(7), duplicates: 58, rows: rows(35, 412) },
    { id: 'l4', name: 'CRM re-check, Q4.csv', date: day(11), duplicates: 104, rows: rows(48, 2050) },
  ];

  // Checks sent through the API, per day, for the last 14 days.
  const r = rng(91);
  const api = Array.from({ length: 14 }, (_, i) => ({ date: day(13 - i), rows: rows(200 + i, 120 + (r() * 260 | 0)) }));

  window.SAMPLE = {
    lists, api, startCredits: 25000,
    examples: [
      { ...pick('maya.torres@northfield.example', 1), risk: 4 },
      { ...pick('priya.raman@harborline.example', 0), risk: 1 },
      { ...pick('jonas47k@oakmere.example', 4), risk: 88 },
      { ...pick('elena.fischer@tidewell.example', 2), risk: 16 },
    ],
    keys: [
      { name: 'Production', tail: '4f2a', made: day(40), used: 'Today' },
      { name: 'Zapier test', tail: 'b81c', made: day(12), used: '3 days ago' },
    ],
    team: [
      { name: 'You', email: 'owner@agency.example', role: 'Owner' },
      { name: 'Nadia Haddad', email: 'nadia@agency.example', role: 'Can check and export' },
      { name: 'Felix Weber', email: 'felix@agency.example', role: 'Can view' },
    ],
  };
  function pick(email, i) {
    const c = cases[i], d = email.split('@')[1];
    return { email, action: c.action, mailbox: c.mailbox, provider: c.provider[0], flags: c.flags, reason: c.reason, facts: c.facts, evidence: c.evidence(d), charged: !c.free };
  }
})();
