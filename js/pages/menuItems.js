// CaterEase — Menu Items Checklist Page (Bilingual)

import { getSections, itemName, itemKey, sectionName } from '../store.js';
import { navigate } from '../router.js';

export function renderMenuItems(container, params) {
  const sectionId = params.section;
  const sections = getSections();
  const section = sections.find(s => s.id === sectionId);

  if (!section) {
    container.innerHTML = `<div class="empty-state"><p>Section not found.</p><a href="#/menu" class="btn btn-primary" style="margin-top:16px">Back</a></div>`;
    return;
  }

  const state = window.__caterease;
  const lang = state.lang;
  if (!state.selections[sectionId]) state.selections[sectionId] = [];

  function isSelected(item) {
    return state.selections[sectionId].includes(itemKey(item));
  }

  function allSelected() {
    return section.items.length > 0 && section.items.every(it => isSelected(it));
  }

  function render() {
    const displaySectionName = sectionName(section, lang);
    container.innerHTML = `
      <div class="page-header">
        <h1>${displaySectionName}</h1>
        <p>${state.selections[sectionId].length} of ${section.items.length} selected.</p>
      </div>

      <div class="card" style="margin-bottom:var(--space-lg);">
        <label class="checkbox-item" style="border-bottom:2px solid var(--color-border); margin-bottom:var(--space-sm); padding-bottom:var(--space-md); font-weight:600;">
          <input type="checkbox" id="select-all" ${allSelected() ? 'checked' : ''} />
          <span>${lang === 'hi' ? 'सभी चुनें' : 'Select All'}</span>
        </label>

        ${section.items.length === 0 ? `
          <p style="color:var(--color-text-secondary); padding:var(--space-md);">No items. Add from Settings.</p>
        ` : section.items.map((item, idx) => `
          <label class="checkbox-item" data-index="${idx}">
            <input type="checkbox" data-key="${itemKey(item)}" ${isSelected(item) ? 'checked' : ''} />
            <span>${itemName(item, lang)}</span>
          </label>
        `).join('')}
      </div>

      <div class="action-bar action-bar-between">
        <a href="#/menu" class="btn btn-ghost"><i data-lucide="arrow-left"></i> ${lang === 'hi' ? 'वापस' : 'Back'}</a>
        <span class="badge" style="font-size:var(--font-size-sm); padding:8px 16px;">${state.selections[sectionId].length} selected</span>
      </div>
    `;

    if (window.lucide) lucide.createIcons();

    container.querySelector('#select-all').addEventListener('change', (e) => {
      state.selections[sectionId] = e.target.checked ? section.items.map(it => itemKey(it)) : [];
      render();
    });

    container.querySelectorAll('[data-key]').forEach(cb => {
      cb.addEventListener('change', (e) => {
        const key = e.target.dataset.key;
        if (e.target.checked) {
          if (!state.selections[sectionId].includes(key)) state.selections[sectionId].push(key);
        } else {
          state.selections[sectionId] = state.selections[sectionId].filter(k => k !== key);
        }
        const selectAll = container.querySelector('#select-all');
        if (selectAll) selectAll.checked = allSelected();
        const badge = container.querySelector('.action-bar .badge');
        if (badge) badge.textContent = `${state.selections[sectionId].length} selected`;
        const headerP = container.querySelector('.page-header p');
        if (headerP) headerP.textContent = `${state.selections[sectionId].length} of ${section.items.length} selected.`;
      });
    });
  }

  render();
}
