/* The one place the dashboard gets data from.
   Today it answers from sample data. To go live, set BASE and turn each method into a fetch call. */
window.API = (() => {
  const S = window.SAMPLE, lists = [...S.lists], singles = [];
  return {
    lists: () => lists,
    list: id => lists.find(l => l.id === id),
    addList(name, text) {
      const { rows, duplicates } = CHECKS.parse(text);
      if (!rows.length) return null;
      const list = { id: 'u' + Date.now(), name, date: new Date(), duplicates, rows, uploaded: true };
      lists.unshift(list);
      return list;
    },
    check(email) {
      const r = S.examples.find(e => e.email === email.trim().toLowerCase()) || CHECKS.check(email);
      singles.unshift(r);
      return r;
    },
    singles: () => singles,
    examples: S.examples, keys: S.keys, team: S.team,
    /* Checks per day for the last 14 days: API calls plus lists. */
    days: () => S.api.map(d => ({ date: d.date, rows: [...d.rows, ...S.lists.filter(l => l.date.toDateString() === d.date.toDateString()).flatMap(l => l.rows)] })),
    credits() {
      const used = this.days().flatMap(d => d.rows).filter(r => r.charged).length;
      return { bought: S.startCredits, used, left: S.startCredits - used };
    },
  };
})();
