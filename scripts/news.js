const {
  splitEntries, extractBibField, normalizeAuthorName, isPortfolioAuthor, decodeLatex, escapeHtml, isUrl,
} = require('../contents/works/bibliography.js');

function leadsWorkshop(authors) {
  return (authors || '').split(/\s+and\s+/i).some((name, index) => {
    const normalized = normalizeAuthorName(name.replace(/\*/g, ''));
    return isPortfolioAuthor(normalized) && (index === 0 || name.includes('*'));
  });
}

function newsItems(bib, category) {
  if (!['journal', 'conference', 'workshop', 'awards', 'grants'].includes(category)) return [];
  const items = [];
  for (const entry of splitEntries(bib)) {
    const field = name => decodeLatex(extractBibField(entry, name));
    const date = field('notificationdate');
    if (!date || (category === 'workshop' && !leadsWorkshop(field('author')))) continue;

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(date)) {
      throw new Error('Invalid notificationdate for ' + field('title') + ': ' + date);
    }
    const label = '<strong>' + escapeHtml(field('title')) + '</strong>';
    const url = extractBibField(entry, 'url');
    const title = isUrl(url) ? '<a href="' + escapeHtml(url) + '">' + label + '</a>' : label;
    let message;
    if (category === 'awards' || category === 'grants') {
      message = 'I have received the ' + title + '.';
    } else {
      const venue = escapeHtml(field('venueabbr') || field('journal') || field('booktitle'));
      const preposition = category === 'journal' ? 'for publication in' : 'to';
      const venueLabel = category === 'journal' ? venue : venue + ' ' + escapeHtml(field('year'));
      const note = field('note');
      const distinction = note ? ` (${escapeHtml(note)})` : '';
      message = `Our paper “${title}” has been accepted ${preposition} <strong>${venueLabel}${distinction}</strong>.`;
    }
    const stamp = '<time datetime="' + date + '">[' + date.replace('-', '/') + ']</time>';
    items.push({ date, html: '<li>' + stamp + ' ' + message + '</li>' });
  }
  return items;
}

module.exports = { newsItems };
