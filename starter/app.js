
'use strict';

const els = {
  form: document.querySelector('.filters'),
  q: document.getElementById('q'),
  domain: document.getElementById('domain'),
  count: document.getElementById('count'),
  state: document.getElementById('state'),
  list: document.getElementById('list'),
  template: document.getElementById('card-template'),
  dialog: document.getElementById('details')
};

let all = [];
let lastTrigger = null;

async function loadInternships() {
  showState('loading');

  try {
    const response = await fetch('data/internships.json');

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const body = await response.json();

    if (!body || !Array.isArray(body.internships)) {
      throw new Error('Invalid internship data format');
    }

    all = body.internships;

    fillDomainOptions(all);
    update();

  } catch (error) {
    console.error('Could not load internships:', error);

    els.count.textContent = 'Unable to load opportunities';
    showState('error');
  }
}

function fillDomainOptions(list) {
  const existingValue = els.domain.value;

  els.domain.replaceChildren(
    new Option('All departments', 'all')
  );

  for (const domain of Board.uniqueValues(list, 'domain')) {
    els.domain.add(new Option(domain, domain));
  }

  if ([...els.domain.options].some(option => option.value === existingValue)) {
    els.domain.value = existingValue;
  }
}

function currentFilters() {
  return {
    query: els.q.value,
    domain: els.domain.value,
    mode: els.form.elements.mode.value
  };
}

function update() {
  const shown = Board.filterInternships(all, currentFilters());

  els.count.textContent = Board.countLabel(shown.length);

  if (shown.length === 0) {
    showState('empty');
  } else {
    showState(null);
    render(shown);
  }
}

function showState(state) {
  els.state.hidden = state === null;
  els.state.replaceChildren();

  els.list.setAttribute(
    'aria-busy',
    state === 'loading' ? 'true' : 'false'
  );

  if (state !== null) {
    els.list.replaceChildren();
  }

  if (!state) return;

  const heading = document.createElement('strong');
  const message = document.createElement('p');

  if (state === 'loading') {
    heading.textContent = 'Finding opportunities...';
    message.textContent = 'Please wait while we load the internships.';
    els.state.append(heading, message);
  }

  if (state === 'empty') {
    heading.textContent = 'No matching internships';
    message.textContent = 'Try another keyword or adjust your filters.';

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Clear all filters';

    button.addEventListener('click', () => {
      els.form.reset();
      update();
      els.q.focus();
    });

    els.state.append(heading, message, button);
  }

  if (state === 'error') {
    heading.textContent = 'Something went wrong';
    message.textContent =
      'We could not load internships. Check your connection and try again.';

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Try again';

    button.addEventListener('click', loadInternships);

    els.state.append(heading, message, button);
  }
}

function render(list) {
  const fragment = document.createDocumentFragment();

  for (const internship of list) {
    const clone = els.template.content.cloneNode(true);

    const card = clone.querySelector('.card');
    const mode = clone.querySelector('.mode-badge');
    const skills = clone.querySelector('.skill-list');
    const deadline = clone.querySelector('.card-deadline');
    const button = clone.querySelector('.details-btn');

    clone.querySelector('.card-domain').textContent =
      internship.domain || 'General';

    clone.querySelector('.card-title').textContent =
      internship.title || 'Internship opportunity';

    clone.querySelector('.card-location').textContent =
      internship.location || 'Location not specified';

    mode.textContent = internship.mode || 'Not specified';
    mode.dataset.mode = internship.mode || '';

    clone.querySelector('.card-openings').textContent =
      internship.openings ?? 'Not specified';

    deadline.textContent = internship.applyBy || 'Not specified';

    for (const skill of Array.isArray(internship.skills)
      ? internship.skills
      : []) {
      const chip = document.createElement('li');
      chip.textContent = skill;
      skills.append(chip);
    }

    button.setAttribute(
      'aria-label',
      `View details for ${internship.title || 'this internship'}`
    );

    button.addEventListener('click', () => {
      openDetails(internship, button);
    });

    card.dataset.id = internship.id || '';

    fragment.append(clone);
  }

  els.list.replaceChildren(fragment);
}

function openDetails(internship, trigger) {
  lastTrigger = trigger;

  const dialog = els.dialog;

  dialog.querySelector('.dialog-domain').textContent =
    internship.domain || 'General';

  dialog.querySelector('#dialog-title').textContent =
    internship.title || 'Internship opportunity';

  dialog.querySelector('.dialog-description').textContent =
    internship.description ||
    'Additional role description is not available in this sample record.';

  dialog.querySelector('.dialog-mode').textContent =
    internship.mode || 'Not specified';

  dialog.querySelector('.dialog-location').textContent =
    internship.location || 'Not specified';

  dialog.querySelector('.dialog-openings').textContent =
    internship.openings ?? 'Not specified';

  dialog.querySelector('.dialog-deadline').textContent =
    internship.applyBy || 'Not specified';

  const skillList = dialog.querySelector('.dialog-skills');
  skillList.replaceChildren();

  for (const skill of Array.isArray(internship.skills)
    ? internship.skills
    : []) {
    const li = document.createElement('li');
    li.textContent = skill;
    skillList.append(li);
  }

  if (!dialog.open) {
    dialog.showModal();
  }
}

function closeDialog() {
  if (els.dialog.open) {
    els.dialog.close();
  }
}

els.dialog.querySelector('.dialog-close')
  .addEventListener('click', closeDialog);

els.dialog.querySelector('.dialog-done')
  .addEventListener('click', closeDialog);

els.dialog.addEventListener('close', () => {
  if (lastTrigger && lastTrigger.isConnected) {
    lastTrigger.focus();
  }
  lastTrigger = null;
});

els.q.addEventListener('input', update);

els.form.addEventListener('change', update);

els.form.addEventListener('reset', () => {
  // Wait until the browser has restored the default form values.
  setTimeout(update, 0);
});

loadInternships();
