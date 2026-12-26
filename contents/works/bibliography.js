(function () {
  const monthOrder = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  function decodeLatex(text) {
    if (!text) return text;

    return text
      .replace(/\{\\'\s*\\i\s*\}|\{\\'\\i\}|\\'\\i/g, '\u00ed')
      .replace(/\{\\'([aeiouAEIOUnN])\}|\\'([aeiouAEIOUnN])/g, function (_match, braced, bare) {
        const ch = braced || bare;
        const map = {
          a: '\u00e1',
          e: '\u00e9',
          i: '\u00ed',
          o: '\u00f3',
          u: '\u00fa',
          n: '\u0144',
          A: '\u00c1',
          E: '\u00c9',
          I: '\u00cd',
          O: '\u00d3',
          U: '\u00da',
          N: '\u0143',
        };
        return map[ch] || ch;
      })
      .replace(/\\`([aeiouAEIOU])/g, function (_match, ch) {
        const map = {
          a: '\u00e0',
          e: '\u00e8',
          i: '\u00ec',
          o: '\u00f2',
          u: '\u00f9',
          A: '\u00c0',
          E: '\u00c8',
          I: '\u00cc',
          O: '\u00d2',
          U: '\u00d9',
        };
        return map[ch] || ch;
      })
      .replace(/\\"([aeiouAEIOU])/g, function (_match, ch) {
        const map = {
          a: '\u00e4',
          e: '\u00eb',
          i: '\u00ef',
          o: '\u00f6',
          u: '\u00fc',
          A: '\u00c4',
          E: '\u00cb',
          I: '\u00cf',
          O: '\u00d6',
          U: '\u00dc',
        };
        return map[ch] || ch;
      })
      .replace(/\\~([nNoO])/g, function (_match, ch) {
        const map = {
          n: '\u00f1',
          N: '\u00d1',
          o: '\u00f5',
          O: '\u00d5',
        };
        return map[ch] || ch;
      })
      .replace(/\\c\{([cC])\}/g, function (_match, ch) {
        return ch === 'c' ? '\u00e7' : '\u00c7';
      })
      .replace(/\\%/g, '%')
      .replace(/\{([^{}]*)\}/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function extractBibField(entry, fieldName) {
    const regex = new RegExp('(?:^|[,\\{\\s])' + fieldName + '\\s*=\\s*', 'i');
    const match = regex.exec(entry);
    if (!match) return null;

    let i = match.index + match[0].length;
    if (i >= entry.length) return null;

    const opener = entry[i];
    if (opener === '{') {
      let depth = 1;
      let j = i + 1;
      while (j < entry.length && depth > 0) {
        if (entry[j] === '{') depth += 1;
        if (entry[j] === '}') depth -= 1;
        j += 1;
      }
      return entry.slice(i + 1, j - 1);
    }

    if (opener === '"') {
      let j = i + 1;
      while (j < entry.length) {
        if (entry[j] === '"' && entry[j - 1] !== '\\') break;
        j += 1;
      }
      return entry.slice(i + 1, j);
    }

    let j = i;
    while (j < entry.length && entry[j] !== ',' && entry[j] !== '\n') j += 1;
    return entry.slice(i, j).trim();
  }

  function normalizeAuthorName(name) {
    const decoded = decodeLatex(name || '');
    const commaMatch = decoded.match(/^([^,]+),\s*(.+)$/);
    if (commaMatch) return commaMatch[2].trim() + ' ' + commaMatch[1].trim();
    return decoded;
  }

  function isPortfolioAuthor(name) {
    return /\bHikari\s+Otsuka\b/i.test(name) || /大塚\s*光莉/.test(name);
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function isUrl(url) {
    return /^https?:\/\//i.test(url || '');
  }

  function formatBadge(note) {
    if (!note || !note.trim()) return '';

    return '<span class="bib-badge">' + escapeHtml(note.trim()) + '</span>';
  }

  function formatAuthors(author, cvLayout) {
    if (!author) return '';

    const authors = author.split(/\s+and\s+/i).map(function (rawName) {
      const hasAsterisk = rawName.indexOf('*') !== -1;
      const normalized = normalizeAuthorName(rawName).replace(/\*/g, '').trim();
      const isMe = isPortfolioAuthor(normalized);
      const displayName = isMe ? '<span class="bib-me">Hikari Otsuka</span>' : escapeHtml(normalized);
      const marker = cvLayout ? '<sup>†</sup>' : '*';
      return displayName + (hasAsterisk ? marker : '');
    });

    if (authors.length === 1) return authors[0];
    if (authors.length === 2) return authors.join(' and ');

    const last = authors[authors.length - 1];
    return authors.slice(0, -1).join(', ') + ', and ' + last;
  }

  function formatBibLink(url, label) {
    return '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener">' + escapeHtml(label) + '</a>';
  }

  function formatVenue(entry, fileType, cvLayout, url) {
    const journal = decodeLatex(extractBibField(entry, 'journal'));
    const booktitle = decodeLatex(extractBibField(entry, 'booktitle'));
    const pages = extractBibField(entry, 'pages');
    const yearMatch = entry.match(/year\s*=\s*\{?(\d{4}(?:-\d{4})?)/i);
    const monthMatch = entry.match(/month\s*=\s*\{?([^,}]+)/i);
    const note = decodeLatex(extractBibField(entry, 'note'));

    const parts = [];
    let venueLine = '';
    if (cvLayout && fileType !== 'others') {
      const fullName = journal || booktitle || '';
      const shortName = decodeLatex(extractBibField(entry, 'venueabbr')) || fullName;
      const label = [shortName, yearMatch && yearMatch[1]].filter(Boolean).join(' ');
      if (label) parts.push('<strong title="' + escapeHtml(fullName) + '">' + escapeHtml(label) + '</strong>');
      const language = decodeLatex(extractBibField(entry, 'presentationlanguage'));
      if (language) parts.push('<em>(Presented in ' + escapeHtml(language) + ')</em>');
    } else if (fileType === 'awards' || fileType === 'others') {
      if (monthMatch && yearMatch) venueLine = monthMatch[1].trim() + ' ' + yearMatch[1];
      else if (yearMatch) venueLine = yearMatch[1];
    } else if (fileType === 'grants') {
      if (yearMatch) venueLine = yearMatch[1];
    } else {
      venueLine = journal || booktitle || '';
      if (pages) venueLine += ', pp.' + pages.replace(/--/g, '-');
      if (yearMatch) venueLine += (venueLine ? ', ' : '') + yearMatch[1];
    }

    if (venueLine) parts.push('<span>' + escapeHtml(venueLine) + '</span>');
    if (isUrl(url)) parts.push(formatBibLink(url, 'URL'));
    if (note && note.trim() && fileType !== 'awards' && fileType !== 'others') parts.push(formatBadge(note));

    return parts.join(' ');
  }

  function formatBibEntry(entry, fileType, cvLayout) {
    const title = decodeLatex(extractBibField(entry, 'title'));
    const author = extractBibField(entry, 'author');
    const url = extractBibField(entry, 'url');
    if (cvLayout && (fileType === 'awards' || fileType === 'grants')) {
      const awarded = extractBibField(entry, 'awarded') ||
        [extractBibField(entry, 'month'), extractBibField(entry, 'year')].filter(Boolean).join(' ');
      const link = isUrl(url) ? ' ' + formatBibLink(url, 'URL') : '';
      return '<article class="recognition-entry"><span class="date">' + escapeHtml(awarded) +
        '</span><div><h3>' + escapeHtml(title) + '</h3><p>' + escapeHtml(extractBibField(entry, 'organization')) + link + '</p></div></article>';
    }
    const englishTitle = cvLayout && fileType === 'non-refereed' && decodeLatex(extractBibField(entry, 'titleen'));
    const displayTitle = englishTitle || title;
    const linkTitle = cvLayout && fileType !== 'others' && displayTitle && isUrl(url);
    const heading = linkTitle ? formatBibLink(url, displayTitle) : escapeHtml(displayTitle);
    const authors = formatAuthors(author, cvLayout);
    const venue = formatVenue(entry, fileType, cvLayout, linkTitle ? null : url);

    return [
      '<article class="bib-entry">',
      displayTitle ? '<h3 class="bib-title">' + heading + '</h3>' : '',
      englishTitle && title ? '<p class="bib-original-title">Japanese Title: <span lang="ja">' + escapeHtml(title) + '</span></p>' : '',
      authors ? '<p class="bib-authors">' + authors + '</p>' : '',
      venue ? '<div class="bib-meta">' + venue + '</div>' : '',
      '</article>',
    ].join('');
  }

  function splitEntries(bibContent) {
    return bibContent.match(/@\w+\{[^@]+(?=@|\s*$)/gs) || [];
  }

  function renderEntries(bibContent, fileType, cvLayout) {
    const entries = [];
    for (const entry of splitEntries(bibContent)) {
      const yearMatch = entry.match(/year\s*=\s*\{?(\d{4})/i);
      const monthMatch = entry.match(/month\s*=\s*\{?([^,}]+)/i);
      const author = extractBibField(entry, 'author') || '';

      let authorOrder = 999;
      author.split(/\s+and\s+/i).forEach(function (rawName, index) {
        const normalized = normalizeAuthorName(rawName).replace(/\*/g, '').trim();
        if (isPortfolioAuthor(normalized)) {
          authorOrder = Math.min(authorOrder, index);
        }
      });

      entries.push({
        text: entry,
        year: yearMatch ? parseInt(yearMatch[1], 10) : 0,
        month: monthMatch ? monthMatch[1].trim() : '',
        authorOrder: authorOrder,
      });
    }

    entries.sort(function (a, b) {
      if (b.year !== a.year) return b.year - a.year;

      const monthA = monthOrder.indexOf(a.month);
      const monthB = monthOrder.indexOf(b.month);
      if (monthB !== monthA) return monthB - monthA;

      return a.authorOrder - b.authorOrder;
    });

    return entries.map(function (entry) {
      return formatBibEntry(entry.text, fileType, cvLayout);
    });
  }

  if (typeof module !== 'undefined') {
    module.exports = { renderEntries, splitEntries, extractBibField, normalizeAuthorName, isPortfolioAuthor, decodeLatex, escapeHtml, isUrl };
    return;
  }

  async function loadBib(element, bibFile, fileType) {
    element.innerHTML = '<p class="bib-loading">Loading...</p>';

    try {
      const response = await fetch('contents/works/' + bibFile);
      if (!response.ok) throw new Error(response.status + ' ' + response.statusText);
      const bibContent = await response.text();
      element.innerHTML = renderEntries(bibContent, fileType, document.body.dataset.version === '3').join('');
    } catch (error) {
      element.innerHTML = '<p class="bib-error">Could not load bibliography.</p>';
      console.error('Error loading ' + bibFile + ':', error);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderBibliographyGroups(loadBib);
  });
}());
