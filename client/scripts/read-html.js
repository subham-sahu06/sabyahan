const SIGNS = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' };

/** The words of a piece of HTML in one line, without tags. */
export const plainText = (html) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&(\w+);/g, (all, name) => SIGNS[name] ?? all)
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();

/** Where the links of a page lead, in their order. */
export const linksOf = (html) => [...html.matchAll(/<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map(([, one, two]) => (one ?? two).replace(/&amp;/g, '&').trim());

/** The rows of all tables of a page: { cells, link }. Works for pages that leave out the closing tags too. */
export const tableRows = (html) =>
  html.split(/<tr\b/i).slice(1).map((row) => ({
    cells: row.split(/<td\b/i).slice(1).map((cell) => plainText(cell.slice(cell.indexOf('>') + 1))),
    link: linksOf(row)[0] ?? '',
  }));
