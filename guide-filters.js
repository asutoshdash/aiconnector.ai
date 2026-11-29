(() => {
  const filter = document.querySelector('.guide-filter');
  const options = filter.querySelector('.guide-options');
  const status = filter.querySelector('[role="status"]');
  const clear = filter.querySelector('button');
  const guides = [...document.querySelectorAll('.article-card')].map(card => ({
    card,
    tags: new Set([...card.querySelectorAll('[data-topic]')].map(tag => tag.dataset.topic))
  }));
  const topics = new Map([...document.querySelectorAll('[data-topic]')].map(tag => [tag.dataset.topic, tag.textContent]));
  const controls = [];
  for (const [key, name] of [...topics].sort((a, b) => a[1].localeCompare(b[1]))) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = key;
    label.append(input, name);
    options.append(label);
    controls.push(input);
  }

  function render() {
    const selected = controls.filter(input => input.checked).map(input => input.value);
    let count = 0;
    for (const {card, tags} of guides) {
      card.hidden = !selected.every(tag => tags.has(tag));
      if (!card.hidden) count++;
    }
    for (const section of document.querySelectorAll('.writing-section section')) {
      section.hidden = !section.querySelector('.article-card:not([hidden])');
    }
    clear.hidden = !selected.length;
    status.textContent = count ? `${count} ${count === 1 ? 'guide' : 'guides'}` : 'No guides match. Remove a topic to broaden the results.';
  }

  function restore() {
    const selected = new URL(location.href).searchParams.getAll('tag');
    for (const input of controls) input.checked = selected.includes(input.value);
    render();
  }

  function update() {
    const url = new URL(location.href);
    url.searchParams.delete('tag');
    for (const input of controls) {
      if (input.checked) url.searchParams.append('tag', input.value);
    }
    history.pushState(null, '', url);
    render();
  }

  filter.addEventListener('change', update);
  clear.addEventListener('click', () => {
    for (const input of controls) input.checked = false;
    controls[0].focus();
    update();
  });
  window.addEventListener('popstate', restore);
  restore();
  filter.hidden = false;
})();
