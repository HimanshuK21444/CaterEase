// CaterEase — Menu Page (Event Header + Category Cards + Language Toggle)

import { getSections, setLanguage, sectionName, itemKey } from '../store.js';
import { navigate } from '../router.js';

export function renderMenu(container) {
  const state = window.__caterease;
  const sections = getSections();
  const lang = state.lang;

  function getSelectedCount(sectionId) {
    return (state.selections[sectionId] || []).length;
  }

  function getTotalSelected() {
    return Object.values(state.selections).reduce((sum, arr) => sum + arr.length, 0);
  }

  container.innerHTML = `
    <div class="action-bar action-bar-between" style="margin-bottom:var(--space-lg);">
      <div class="page-header" style="margin-bottom:0;">
        <h1>Wedding Menu</h1>
        <p>Fill in event details and select items from each category.</p>
      </div>
      <div class="lang-toggle" id="lang-toggle">
        <button class="lang-option ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
        <button class="lang-option ${lang === 'hi' ? 'active' : ''}" data-lang="hi">हिं</button>
      </div>
    </div>

    <div class="card" style="margin-bottom:var(--space-xl);">
      <h3 style="margin-bottom:var(--space-md);">Event Details</h3>
      <div class="form-row">
        <div class="input-group">
          <label for="menu-date">Date *</label>
          <input type="date" class="input" id="menu-date" value="${state.eventHeader.date}" required />
        </div>
        <div class="input-group">
          <label for="menu-location">Location *</label>
          <input type="text" class="input" id="menu-location" placeholder="e.g. Jaipur Banquet Hall" value="${state.eventHeader.location}" required />
        </div>
        <div class="input-group">
          <label for="menu-persons">Number of Persons *</label>
          <input type="number" class="input" id="menu-persons" placeholder="e.g. 200" min="1" value="${state.eventHeader.persons}" required />
        </div>
      </div>
    </div>

    <h3 style="margin-bottom:var(--space-md);">Select Categories</h3>
    <div class="section-grid" id="category-grid">
      ${sections.map(sec => {
        const count = getSelectedCount(sec.id);
        const icon = sec.icon || 'folder';
        const displayName = sectionName(sec, lang);
        return `
          <div class="card card-clickable category-card" data-section-id="${sec.id}">
            <div class="card-icon"><i data-lucide="${icon}"></i></div>
            <h3>${displayName}</h3>
            <p class="card-count">${sec.items.length} items</p>
            ${count > 0 ? `<span class="badge">${count} selected</span>` : `<span class="badge badge-outline">0</span>`}
          </div>
        `;
      }).join('')}
    </div>

    <hr class="divider" />
    <div class="action-bar action-bar-between">
      <a href="#/home" class="btn btn-ghost"><i data-lucide="arrow-left"></i> Back</a>
      <button class="btn btn-primary" id="menu-review-btn" ${getTotalSelected() === 0 ? 'disabled' : ''}>
        <i data-lucide="check-circle"></i> Review & Submit (${getTotalSelected()})
      </button>
    </div>
  `;

  if (window.lucide) lucide.createIcons();

  // Language toggle
  container.querySelectorAll('#lang-toggle .lang-option').forEach(btn => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      setLanguage(state.lang);
      renderMenu(container);
    });
  });

  // Save header
  const dateInput = container.querySelector('#menu-date');
  const locInput = container.querySelector('#menu-location');
  const persInput = container.querySelector('#menu-persons');
  function saveHeader() {
    state.eventHeader.date = dateInput.value;
    state.eventHeader.location = locInput.value;
    state.eventHeader.persons = persInput.value;
  }
  dateInput.addEventListener('change', saveHeader);
  locInput.addEventListener('input', saveHeader);
  persInput.addEventListener('input', saveHeader);

  // Category clicks
  container.querySelectorAll('[data-section-id]').forEach(card => {
    card.addEventListener('click', () => {
      saveHeader();
      navigate(`/menu/items?section=${card.dataset.sectionId}`);
    });
  });

  // Review button
  container.querySelector('#menu-review-btn').addEventListener('click', () => {
    saveHeader();
    if (!state.eventHeader.date || !state.eventHeader.location || !state.eventHeader.persons) {
      alert('Please fill in all event details (Date, Location, Number of Persons).');
      return;
    }
    navigate('/menu/review');
  });
}
