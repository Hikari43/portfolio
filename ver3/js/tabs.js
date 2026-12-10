(() => {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const aliases = { profile: 'bio', works: 'publications' };

  function activate(index) {
    for (const [i, tab] of tabs.entries()) {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    }
  }

  function activateFromLocation() {
    const hash = location.hash.slice(1);
    if (hash === 'main-content') return;
    const target = document.getElementById(aliases[hash] || hash);
    const index = panels.indexOf(target?.closest('[role="tabpanel"]'));
    activate(Math.max(index, 0));
  }

  function select(index) {
    activate(index);
    const hash = tabs[index].hash;
    if (location.hash !== hash) history.pushState(null, '', hash);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index);
    });
    tab.addEventListener('keydown', event => {
      let next;
      switch (event.key) {
        case 'ArrowRight': next = (index + 1) % tabs.length; break;
        case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        case ' ': next = index; break;
        default: return;
      }
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });

  activate(0);
  activateFromLocation();
  window.addEventListener('hashchange', activateFromLocation);
  window.addEventListener('popstate', activateFromLocation);
})();
