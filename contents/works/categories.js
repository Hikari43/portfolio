const bibliographyCategories = [
  { id: 'journal', title: 'Journal Papers (Refereed)', cvTitle: 'International Journal Articles', file: 'refereed_journal.bib' },
  { id: 'conference', title: 'Conference Papers (Refereed)', cvTitle: 'International Conference Papers (Peer-reviewed)', file: 'refereed_conference.bib' },
  { id: 'workshop', title: 'Workshop Papers (Refereed, including non-proceedings)', cvTitle: 'International Workshop Papers (Peer-reviewed)', file: 'refereed_workshop.bib' },
  { id: 'non-refereed', title: 'Non-Refereed Papers', cvTitle: 'Domestic Conference and Workshop Presentations', file: 'non-refereed.bib' },
  { id: 'working', title: 'Working Papers', file: 'working_papers.bib' },
  { id: 'awards', title: 'Awards', panel: 'recognition', file: 'awards.bib' },
  { id: 'grants', title: 'Grants', cvTitle: 'Fellowships', panel: 'recognition', file: 'grants.bib' },
  { id: 'others', title: 'Others', panel: 'misc', file: 'others.bib' },
];

function renderBibliographyGroups(loadBib) {
  const template = document.getElementById('bibliography-group');
  for (const { id, title, cvTitle, panel = 'publications', file } of bibliographyCategories) {
    const group = template.content.cloneNode(true);
    const heading = group.querySelector('h1, h2, h3');
    const list = group.querySelector('div');
    const target = document.getElementById(panel + '-groups');
    heading.textContent = target ? (cvTitle || title) : title;
    heading.id = id + '-title';
    list.id = id + '-bib';

    const section = group.querySelector('section');
    if (section) section.setAttribute('aria-labelledby', heading.id);

    if (target) target.append(group);
    else template.before(group);
    loadBib(list, file, id);
  }
}

if (typeof module !== 'undefined') module.exports = bibliographyCategories;
