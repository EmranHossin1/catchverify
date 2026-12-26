/* Checks that need no server: format, typo domains, disposable, role, free and duplicates.
   These are real and run on whatever the user types or uploads. */
(() => {
  const set = s => new Set(s.split(' '));
  const disposable = set('mailinator.com yopmail.com guerrillamail.com 10minutemail.com temp-mail.org tempmail.com trashmail.com sharklasers.com getnada.com maildrop.cc dispostable.com throwawaymail.com fakeinbox.com mintemail.com mohmal.com emailondeck.com moakt.com');
  const role = set('info sales support hello team admin contact help office billing press marketing hr jobs careers security abuse postmaster webmaster noreply no-reply');
  const free = set('gmail.com outlook.com hotmail.com yahoo.com icloud.com aol.com live.com proton.me protonmail.com gmx.com');
  const typo = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gnail.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'iclod.com': 'icloud.com' };
  const shape = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;

  function check(raw) {
    const email = raw.trim().toLowerCase(), [local, domain] = email.split('@');
    const base = { email, provider: 'Not checked yet', charged: false };
    if (!shape.test(email) || local.length > 64 || email.length > 254)
      return { ...base, action: 'stop', mailbox: 'Does not exist', risk: 100, flags: ['bad format'], reason: 'This is not a valid email address', facts: [-1], evidence: [['Format', 'Fails the address format rules']] };
    const flags = [];
    if (role.has(local)) flags.push('role');
    if (free.has(domain)) flags.push('free');
    const ok = [['Format', 'Valid']];
    if (typo[domain])
      return { ...base, action: 'stop', mailbox: 'Not provable', risk: 95, flags: [...flags, 'typo'], reason: `Did you mean ${local}@${typo[domain]}?`, facts: [1, -1], evidence: [...ok, ['Domain', `${domain} looks like a typo of ${typo[domain]}`]] };
    if (disposable.has(domain))
      return { ...base, action: 'stop', mailbox: 'Not provable', risk: 90, flags: [...flags, 'disposable'], reason: 'This is a throwaway address', facts: [1, -1], evidence: [...ok, ['Domain', `${domain} is a disposable mail provider`]] };
    return { ...base, action: 'pending', mailbox: 'Not checked yet', risk: null, flags, reason: 'Passed the first checks. The mailbox check needs the server, which is not connected in this draft.',
      facts: [1, 1, 1, flags.includes('role') ? 0 : 1, 0], evidence: [...ok, ['Typo', 'None found'], ['Disposable', 'No'], ['Role address', flags.includes('role') ? 'Yes' : 'No'], ['Mail server', 'Waiting for the server to be connected']] };
  }

  /* Finds the email in each line of a CSV or text file, and drops repeats. */
  function parse(text) {
    const seen = new Set(), rows = [];
    let duplicates = 0;
    text.split(/\r?\n/).forEach((line, i) => {
      const cells = line.split(/[,;\t]/).map(c => c.trim().replace(/^"|"$/g, ''));
      const cell = cells.find(c => c.includes('@'));
      if (!cell) return;
      const key = cell.toLowerCase();
      if (seen.has(key)) { duplicates++; return; }
      seen.add(key);
      rows.push(check(cell));
    });
    return { rows, duplicates };
  }
  window.CHECKS = { check, parse };
})();
