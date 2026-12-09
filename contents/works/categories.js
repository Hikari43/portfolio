function renderBibliographyGroups(loadBib) {
  const categories = [
    { id: 'journal', title: 'Journal Papers (Refereed)', file: 'refereed_journal.bib' },
    { id: 'conference', title: 'Conference Papers (Refereed)', file: 'refereed_conference.bib' },
    { id: 'workshop', title: 'Workshop Papers (Refereed, including non-proceedings)', file: 'refereed_workshop.bib' },
    { id: 'non-refereed', title: 'Non-Refereed Papers', file: 'non-refereed.bib' },
    { id: 'awards', title: 'Awards', file: 'awards.bib' },
    { id: 'grants', title: 'Grants', file: 'grants.bib' },
    { id: 'others', title: 'Others', file: 'others.bib' },
  ];

  const template = document.getElementById('bibliography-group');
  for (const { id, title, file } of categories) {
    const group = template.content.cloneNode(true);
    const heading = group.querySelector('h1, h2, h3');
    const list = group.querySelector('div');
    heading.textContent = title;
    heading.id = id + '-title';
    list.id = id + '-bib';

    const section = group.querySelector('section');
    if (section) section.setAttribute('aria-labelledby', heading.id);

    template.before(group);
    loadBib(list, file, id);
  }
}
