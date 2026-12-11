(function () {
  const input = document.querySelector('#ea-catalog-search');
  const rows = [...document.querySelectorAll('.ea-catalog-item')];
  const buttons = [...document.querySelectorAll('.ea-catalog-filters button')];
  const count = document.querySelector('#ea-catalog-count');
  if (!input || !rows.length || !count) return;
  let filter = 'all';
  function update() {
    const term = input.value.trim().toLocaleLowerCase();
    let visible = 0;
    for (const row of rows) {
      const matches = (filter === 'all' || (filter === 'gold' ? row.dataset.gold === 'true' : row.dataset.platform.includes(filter)))
        && row.dataset.name.includes(term);
      row.hidden = !matches;
      if (matches) visible++;
    }
    count.textContent = `${visible} / ${rows.length}`;
  }
  input.addEventListener('input', update);
  for (const button of buttons) button.addEventListener('click', () => {
    filter = button.dataset.filter;
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    update();
  });
  update();
})();
