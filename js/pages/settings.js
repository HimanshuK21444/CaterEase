// CaterEase — Settings Page (Bilingual with Auto-Translate)

import {
  getSections, addSection, updateSection, deleteSection,
  addMenuItem, updateMenuItem, deleteMenuItem
} from '../store.js';
import { translateToHindi } from '../translate.js';

let translateTimer = null;

function debounceTranslate(inputEl, targetEl) {
  inputEl.addEventListener('input', () => {
    clearTimeout(translateTimer);
    translateTimer = setTimeout(async () => {
      const text = inputEl.value.trim();
      if (!text) { targetEl.value = ''; return; }
      // Only auto-translate if Hindi field is empty or was auto-filled
      if (!targetEl.dataset.manual) {
        targetEl.classList.add('translating');
        targetEl.placeholder = 'Translating...';
        const translated = await translateToHindi(text);
        if (!targetEl.dataset.manual) {
          targetEl.value = translated;
        }
        targetEl.classList.remove('translating');
        targetEl.placeholder = 'हिंदी नाम';
      }
    }, 600);
  });

  // If user manually types in Hindi field, mark it
  targetEl.addEventListener('input', () => {
    targetEl.dataset.manual = 'true';
  });
  // Reset manual flag when English field is cleared
  inputEl.addEventListener('input', () => {
    if (!inputEl.value.trim()) {
      delete targetEl.dataset.manual;
    }
  });
}

export function renderSettings(container) {
  let expandedSection = null;

  function render() {
    const sections = getSections();

    container.innerHTML = `
      <div class="page-header">
        <h1>Settings</h1>
        <p>Manage menu sections & items. Type in English — Hindi auto-fills. Or type Hindi manually.</p>
      </div>

      <div class="card" style="margin-bottom:var(--space-lg);">
        <h4 style="margin-bottom:var(--space-md);">Add New Section</h4>
        <div class="form-row" style="margin-bottom:var(--space-md);">
          <div class="input-group">
            <label>English Name *</label>
            <input type="text" class="input" id="new-sec-en" placeholder="e.g. Beverages" />
          </div>
          <div class="input-group">
            <label>Hindi Name (auto-translates) </label>
            <input type="text" class="input" id="new-sec-hi" placeholder="हिंदी नाम" />
          </div>
          <div class="input-group">
            <label>Icon</label>
            <input type="text" class="input" id="new-sec-icon" placeholder="e.g. coffee" value="folder" />
          </div>
        </div>
        <button class="btn btn-primary" id="btn-add-section"><i data-lucide="plus"></i> Add Section</button>
      </div>

      <div id="sections-list">
        ${sections.map(sec => {
          const isExpanded = expandedSection === sec.id;
          return `
            <div class="section-list-item" data-id="${sec.id}" style="${isExpanded ? 'border-bottom-left-radius:0; border-bottom-right-radius:0; margin-bottom:0;' : ''}">
              <div class="section-name" data-toggle="${sec.id}">
                <i data-lucide="${isExpanded ? 'chevron-down' : 'chevron-right'}" style="width:18px;height:18px;"></i>
                <i data-lucide="${sec.icon || 'folder'}" style="width:20px;height:20px;color:var(--color-accent);"></i>
                ${sec.name}
                ${sec.nameHi && sec.nameHi !== sec.name ? `<span style="color:var(--color-text-secondary); font-size:var(--font-size-sm);">(${sec.nameHi})</span>` : ''}
                <span class="badge badge-outline" style="margin-left:4px;">${sec.items.length}</span>
              </div>
              <div class="section-actions">
                <button class="btn btn-ghost btn-sm" data-rename="${sec.id}" title="Edit"><i data-lucide="pencil"></i></button>
                <button class="btn btn-ghost btn-sm" data-delete-section="${sec.id}" title="Delete" style="color:var(--color-danger);"><i data-lucide="trash-2"></i></button>
              </div>
            </div>
            ${isExpanded ? renderItemsList(sec) : ''}
          `;
        }).join('')}
      </div>

      ${sections.length === 0 ? `
        <div class="card" style="text-align:center; padding:var(--space-2xl);">
          <p style="color:var(--color-text-secondary);">No sections yet.</p>
        </div>
      ` : ''}
    `;

    if (window.lucide) lucide.createIcons();
    attachEvents(sections);

    // Wire up auto-translate on the "Add Section" form
    const secEn = container.querySelector('#new-sec-en');
    const secHi = container.querySelector('#new-sec-hi');
    if (secEn && secHi) debounceTranslate(secEn, secHi);

    // Wire up auto-translate on each "Add Item" form
    sections.forEach(sec => {
      if (expandedSection === sec.id) {
        const itemEn = container.querySelector(`#new-item-en-${sec.id}`);
        const itemHi = container.querySelector(`#new-item-hi-${sec.id}`);
        if (itemEn && itemHi) debounceTranslate(itemEn, itemHi);
      }
    });
  }

  function renderItemsList(sec) {
    return `
      <div class="menu-items-list" style="border:1px solid var(--color-border); border-top:none; border-radius:0 0 var(--radius-sm) var(--radius-sm); margin-bottom:var(--space-sm); padding:var(--space-md) var(--space-lg); background:var(--color-surface-alt);">
        ${sec.items.length === 0 ? `
          <p style="color:var(--color-text-secondary); padding:var(--space-sm) 0; font-size:var(--font-size-sm);">No items yet.</p>
        ` : sec.items.map((item, idx) => {
          const en = typeof item === 'string' ? item : item.en;
          const hi = typeof item === 'string' ? item : (item.hi || '');
          return `
            <div class="menu-item-row">
              <span style="font-size:var(--font-size-sm);">
                ${en}${hi && hi !== en ? ` <span style="color:var(--color-text-secondary);">(${hi})</span>` : ''}
              </span>
              <div class="action-bar" style="gap:2px;">
                <button class="btn btn-ghost btn-sm" data-edit-item="${sec.id}" data-item-index="${idx}" title="Edit"><i data-lucide="pencil" style="width:14px;height:14px;"></i></button>
                <button class="btn btn-ghost btn-sm" data-delete-item="${sec.id}" data-item-index="${idx}" title="Delete" style="color:var(--color-danger);"><i data-lucide="x" style="width:14px;height:14px;"></i></button>
              </div>
            </div>
          `;
        }).join('')}
        <div style="margin-top:var(--space-sm);">
          <div class="form-row" style="margin-bottom:var(--space-sm);">
            <div class="input-group">
              <input type="text" class="input" placeholder="English name *" id="new-item-en-${sec.id}" style="min-height:36px; font-size:var(--font-size-sm);" />
            </div>
            <div class="input-group">
              <input type="text" class="input" placeholder="हिंदी (auto)" id="new-item-hi-${sec.id}" style="min-height:36px; font-size:var(--font-size-sm);" />
            </div>
          </div>
          <button class="btn btn-primary btn-sm" data-add-item="${sec.id}"><i data-lucide="plus" style="width:14px;height:14px;"></i> Add Item</button>
        </div>
      </div>
    `;
  }

  function attachEvents(sections) {
    container.querySelectorAll('[data-toggle]').forEach(el => {
      el.addEventListener('click', () => {
        expandedSection = expandedSection === el.dataset.toggle ? null : el.dataset.toggle;
        render();
      });
    });

    container.querySelector('#btn-add-section')?.addEventListener('click', () => {
      const en = container.querySelector('#new-sec-en').value.trim();
      const hi = container.querySelector('#new-sec-hi').value.trim();
      const icon = container.querySelector('#new-sec-icon').value.trim() || 'folder';
      if (!en) { alert('English name is required.'); return; }
      addSection(en, hi || en, icon);
      render();
    });

    container.querySelectorAll('[data-rename]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.rename;
        const sec = sections.find(s => s.id === id);
        const newEn = prompt('English name:', sec?.name || '');
        if (!newEn || !newEn.trim()) return;
        const newHi = prompt('Hindi name (हिंदी नाम):', sec?.nameHi || '');
        updateSection(id, { name: newEn.trim(), nameHi: (newHi || newEn).trim() });
        render();
      });
    });

    container.querySelectorAll('[data-delete-section]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-delete-section');
        if (confirm('Delete this section and all its items?')) {
          deleteSection(id);
          if (expandedSection === id) expandedSection = null;
          render();
        }
      });
    });

    container.querySelectorAll('[data-add-item]').forEach(btn => {
      btn.addEventListener('click', () => {
        const secId = btn.dataset.addItem;
        const enInput = container.querySelector(`#new-item-en-${secId}`);
        const hiInput = container.querySelector(`#new-item-hi-${secId}`);
        const en = enInput?.value.trim();
        const hi = hiInput?.value.trim();
        if (!en) { alert('English name is required.'); return; }
        addMenuItem(secId, en, hi || en);
        render();
      });
    });

    container.querySelectorAll('[id^="new-item-en-"]').forEach(input => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const secId = input.id.replace('new-item-en-', '');
          const hiInput = container.querySelector(`#new-item-hi-${secId}`);
          const en = input.value.trim();
          const hi = hiInput?.value.trim();
          if (en) { addMenuItem(secId, en, hi || en); render(); }
        }
      });
    });

    container.querySelectorAll('[data-edit-item]').forEach(btn => {
      btn.addEventListener('click', () => {
        const secId = btn.dataset.editItem;
        const idx = parseInt(btn.dataset.itemIndex);
        const sec = sections.find(s => s.id === secId);
        const item = sec?.items[idx];
        const currentEn = typeof item === 'string' ? item : item.en;
        const currentHi = typeof item === 'string' ? item : (item.hi || '');
        const newEn = prompt('English name:', currentEn);
        if (!newEn || !newEn.trim()) return;
        const newHi = prompt('Hindi name (हिंदी नाम):', currentHi);
        updateMenuItem(secId, idx, newEn.trim(), (newHi || newEn).trim());
        render();
      });
    });

    container.querySelectorAll('[data-delete-item]').forEach(btn => {
      btn.addEventListener('click', () => {
        const secId = btn.dataset.deleteItem;
        const idx = parseInt(btn.dataset.itemIndex);
        if (confirm('Delete this item?')) {
          deleteMenuItem(secId, idx);
          render();
        }
      });
    });
  }

  render();
}
