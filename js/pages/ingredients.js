// CaterEase — Ingredients Page (Bilingual)

import { getSections, setLanguage, sectionName, findItem, itemName } from '../store.js';

export function renderIngredients(container) {
  const state = window.__caterease;
  const lang = state.lang;
  const sections = getSections();

  const allSelectedItems = [];
  sections.forEach(sec => {
    const selected = state.selections[sec.id] || [];
    selected.forEach(key => {
      const item = findItem(sec, key);
      allSelectedItems.push({ sectionEn: sec.name, sectionHi: sec.nameHi, itemEn: item.en, itemHi: item.hi, qty: '' });
    });
  });

  container.innerHTML = `
    <div class="action-bar action-bar-between" style="margin-bottom:var(--space-lg);">
      <div class="page-header" style="margin-bottom:0;">
        <h1>${lang === 'hi' ? 'सामग्री' : 'Ingredients'}</h1>
        <p>${lang === 'hi' ? 'अपने इवेंट के लिए सामग्री की सूची।' : 'Ingredient list for your event.'}</p>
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
          <label>Date</label>
          <input type="date" class="input" id="ing-date" value="${state.eventHeader.date}" />
        </div>
        <div class="input-group">
          <label>Location</label>
          <input type="text" class="input" id="ing-location" placeholder="Location" value="${state.eventHeader.location}" />
        </div>
        <div class="input-group">
          <label>Persons</label>
          <input type="number" class="input" id="ing-persons" placeholder="200" value="${state.eventHeader.persons}" />
        </div>
      </div>
    </div>

    ${allSelectedItems.length === 0 ? `
      <div class="card" style="text-align:center; padding:var(--space-2xl);">
        <p style="color:var(--color-text-secondary);">No menu items selected. Go to <a href="#/menu">Wedding Menu</a> first.</p>
      </div>
    ` : `
      <div class="table-wrap" style="margin-bottom:var(--space-lg);">
        <table class="table" id="ingredients-table">
          <thead>
            <tr>
              <th>#</th>
              <th>${lang === 'hi' ? 'वर्ग' : 'Section'}</th>
              <th>${lang === 'hi' ? 'आइटम' : 'Item'}</th>
              <th>${lang === 'hi' ? 'मात्रा' : 'Quantity'}</th>
            </tr>
          </thead>
          <tbody>
            ${allSelectedItems.map((row, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td>${lang === 'hi' ? row.sectionHi : row.sectionEn}</td>
                <td>${lang === 'hi' ? row.itemHi : row.itemEn}</td>
                <td><input type="text" class="input" style="min-height:36px; font-size:var(--font-size-sm); max-width:150px;" placeholder="${lang === 'hi' ? 'जैसे 2 किलो' : 'e.g. 2 kg'}" data-qty="${idx}" /></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="action-bar no-print" style="justify-content:flex-end;">
        <button class="btn btn-secondary" id="btn-ing-print"><i data-lucide="printer"></i> Print</button>
        <button class="btn btn-primary" id="btn-ing-docx"><i data-lucide="file-down"></i> Generate .docx</button>
      </div>
    `}
  `;

  if (window.lucide) lucide.createIcons();

  // Language toggle
  container.querySelectorAll('#lang-toggle .lang-option').forEach(btn => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      setLanguage(state.lang);
      renderIngredients(container);
    });
  });

  container.querySelector('#btn-ing-print')?.addEventListener('click', () => window.print());
  container.querySelector('#btn-ing-docx')?.addEventListener('click', () => {
    generateIngredientsDocx(state, allSelectedItems, container, lang);
  });
}

async function generateIngredientsDocx(state, items, container, lang) {
  try {
    const { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle, UnderlineType } = window.docx;

    const qtyInputs = container.querySelectorAll('[data-qty]');
    qtyInputs.forEach(input => {
      items[parseInt(input.dataset.qty)].qty = input.value || '—';
    });

    let displayDate = state.eventHeader.date;
    if (displayDate) {
      try { displayDate = new Date(displayDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }); } catch(e) {}
    }

    const headerText = `${displayDate || '—'} - ${state.eventHeader.location || '—'} - (${state.eventHeader.persons || '—'} People)`;

    const borderStyle = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
    const borders = { top: borderStyle, bottom: borderStyle, left: borderStyle, right: borderStyle };

    const headerLabels = lang === 'hi' ? ['#', 'वर्ग', 'आइटम', 'मात्रा'] : ['#', 'Section', 'Item', 'Quantity'];

    const headerRow = new TableRow({
      children: headerLabels.map(text =>
        new TableCell({
          borders,
          children: [new Paragraph({ children: [new TextRun({ text, bold: true, size: 22, font: 'Calibri' })] })],
        })
      ),
    });

    const dataRows = items.map((row, idx) =>
      new TableRow({
        children: [
          `${idx + 1}`,
          lang === 'hi' ? row.sectionHi : row.sectionEn,
          lang === 'hi' ? row.itemHi : row.itemEn,
          row.qty
        ].map(text =>
          new TableCell({
            borders,
            children: [new Paragraph({ children: [new TextRun({ text, size: 22, font: 'Calibri' })] })],
          })
        ),
      })
    );

    const doc = new Document({
      sections: [{
        properties: {
          page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
            children: [new TextRun({ text: headerText, bold: true, underline: { type: UnderlineType.SINGLE }, size: 28, font: 'Calibri' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 },
            children: [new TextRun({ text: lang === 'hi' ? 'सामग्री सूची' : 'INGREDIENTS LIST', bold: true, size: 28, font: 'Calibri' })],
          }),
          new Table({ rows: [headerRow, ...dataRows], width: { size: 100, type: WidthType.PERCENTAGE } }),
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ingredients_${state.eventHeader.date || 'event'}.docx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Ingredient doc generation failed:', err);
    alert('Failed to generate document.');
  }
}
