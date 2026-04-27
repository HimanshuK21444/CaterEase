// CaterEase — Menu Review & Document Generation (Two-Column Preview + Bilingual)

import { getSections, saveEvent, sectionName, findItem, itemName } from '../store.js';
import { navigate } from '../router.js';

export function renderMenuReview(container) {
  const state = window.__caterease;
  const sections = getSections();
  const lang = state.lang;
  const { date, location, persons } = state.eventHeader;

  const selectedSections = sections.filter(sec =>
    state.selections[sec.id] && state.selections[sec.id].length > 0
  );
  const totalItems = Object.values(state.selections).reduce((sum, arr) => sum + arr.length, 0);

  // Format date nicely
  let displayDate = date;
  if (date) {
    try {
      const d = new Date(date);
      displayDate = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch(e) {}
  }

  // Split sections into left and right halves (same as docx)
  const midpoint = Math.ceil(selectedSections.length / 2);
  const leftSections = selectedSections.slice(0, midpoint);
  const rightSections = selectedSections.slice(midpoint);

  function renderColumnSections(secs) {
    return secs.map(sec => {
      const items = state.selections[sec.id] || [];
      return `
        <div class="preview-section">
          <h3 class="preview-section-title">${sectionName(sec, lang)}</h3>
          <ol class="preview-items-list">
            ${items.map(key => `<li>${itemName(findItem(sec, key), lang)}</li>`).join('')}
          </ol>
        </div>
      `;
    }).join('');
  }

  const headerText = `${displayDate} - ${location} - (${persons} People)`;

  container.innerHTML = `
    <div class="action-bar action-bar-between no-print" style="margin-bottom:var(--space-lg);">
      <div class="page-header" style="margin-bottom:0;">
        <h1>Review Menu</h1>
        <p>This is how your document will look.</p>
      </div>
      <div class="action-bar">
        <button class="btn btn-secondary" id="btn-print"><i data-lucide="printer"></i> Print</button>
        <button class="btn btn-primary" id="btn-generate"><i data-lucide="file-down"></i> Download .docx</button>
        <button class="btn btn-primary" id="btn-save" style="background:var(--color-success);"><i data-lucide="save"></i> Save Event</button>
      </div>
    </div>

    <!-- Document Preview (matches docx output) -->
    <div class="doc-preview" id="doc-preview">
      <div class="doc-page">
        <h2 class="doc-header">${headerText}</h2>
        <div class="doc-columns">
          <div class="doc-col doc-col-left">
            ${renderColumnSections(leftSections)}
          </div>
          <div class="doc-col doc-col-right">
            ${renderColumnSections(rightSections)}
          </div>
        </div>
      </div>
    </div>

    <div class="action-bar action-bar-between no-print" style="margin-top:var(--space-lg);">
      <a href="#/menu" class="btn btn-ghost"><i data-lucide="arrow-left"></i> Back to Edit</a>
      <div class="action-bar">
        <button class="btn btn-secondary btn-print-2" id="btn-print-2"><i data-lucide="printer"></i> Print</button>
        <button class="btn btn-primary btn-generate-2" id="btn-generate-2"><i data-lucide="file-down"></i> Download .docx</button>
      </div>
    </div>
  `;

  if (window.lucide) lucide.createIcons();

  // Print
  const printHandler = () => window.print();
  container.querySelector('#btn-print').addEventListener('click', printHandler);
  container.querySelector('#btn-print-2').addEventListener('click', printHandler);

  // Save
  container.querySelector('#btn-save').addEventListener('click', () => {
    const event = {
      id: state.editingEventId || undefined,
      date, location, persons,
      selections: { ...state.selections },
      language: lang,
    };
    saveEvent(event);
    state.editingEventId = null;
    alert('Event saved!');
    navigate('/history');
  });

  // Generate docx
  const generateHandler = () => generateDocx(state, selectedSections, lang);
  container.querySelector('#btn-generate').addEventListener('click', generateHandler);
  container.querySelector('#btn-generate-2').addEventListener('click', generateHandler);
}

async function generateDocx(state, selectedSections, lang) {
  try {
    const {
      Document, Packer, Paragraph, TextRun, AlignmentType,
      Table, TableRow, TableCell, WidthType, BorderStyle, UnderlineType,
      ShadingType
    } = window.docx;

    const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

    // Thin solid border for boxes
    const thinBorder = { style: BorderStyle.SINGLE, size: 1, color: '333333' };
    const boxBorders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder };

    // Page border (decorative)
    const pageBorder = { style: BorderStyle.SINGLE, size: 6, color: '444444', space: 24 };

    let displayDate = state.eventHeader.date;
    if (displayDate) {
      try {
        displayDate = new Date(displayDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
      } catch(e) {}
    }

    // Build section content for one column — each section title in a bordered box
    function buildSectionParagraphs(secs) {
      const children = [];
      secs.forEach((sec, si) => {
        if (si > 0) children.push(new Paragraph({ spacing: { before: 360 }, children: [] }));

        // Section title inside a bordered box (single-cell table)
        const titleBox = new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: boxBorders,
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  borders: boxBorders,
                  shading: { type: ShadingType.CLEAR, fill: 'F5F5F5' },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      spacing: { before: 40, after: 40 },
                      children: [
                        new TextRun({
                          text: sectionName(sec, lang),
                          bold: true,
                          size: 26,
                          font: 'Calibri',
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        });
        children.push(titleBox);

        // Spacer after title box
        children.push(new Paragraph({ spacing: { before: 100, after: 60 }, children: [] }));

        // Items — numbered
        const items = state.selections[sec.id] || [];
        items.forEach((key, idx) => {
          children.push(new Paragraph({
            spacing: { after: 50 },
            indent: { left: 200 },
            children: [
              new TextRun({
                text: `${idx + 1}. `,
                bold: true,
                size: 22,
                font: 'Calibri',
              }),
              new TextRun({
                text: itemName(findItem(sec, key), lang),
                size: 22,
                font: 'Calibri',
              }),
            ],
          }));
        });
      });
      if (children.length === 0) children.push(new Paragraph({ children: [] }));
      return children;
    }

    const midpoint = Math.ceil(selectedSections.length / 2);
    const leftChildren = buildSectionParagraphs(selectedSections.slice(0, midpoint));
    const rightChildren = buildSectionParagraphs(selectedSections.slice(midpoint));

    const headerText = `${displayDate} - ${state.eventHeader.location} - (${state.eventHeader.persons} People)`;

    // Header inside a bordered box (single-cell table)
    const headerBox = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: boxBorders,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              borders: boxBorders,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 80, after: 80 },
                  children: [
                    new TextRun({
                      text: headerText,
                      bold: true,
                      underline: { type: UnderlineType.SINGLE },
                      size: 30,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });

    // Spacer between header and content
    const spacer = new Paragraph({ spacing: { before: 300, after: 100 }, children: [] });

    // Two-column content table (no borders)
    const contentTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: noBorders,
      rows: [
        new TableRow({
          cantSplit: false,
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              borders: noBorders,
              margins: { top: 0, bottom: 0, left: 0, right: 200 },
              children: leftChildren,
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              borders: noBorders,
              margins: { top: 0, bottom: 0, left: 200, right: 0 },
              children: rightChildren,
            }),
          ],
        }),
      ],
    });

    const doc = new Document({
      sections: [{
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
            borders: {
              pageBorderTop: pageBorder,
              pageBorderBottom: pageBorder,
              pageBorderLeft: pageBorder,
              pageBorderRight: pageBorder,
            },
          },
        },
        children: [headerBox, spacer, contentTable],
      }],
    });

    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Menu_${state.eventHeader.date || 'event'}_${state.eventHeader.location || ''}.docx`.replace(/\s+/g, '_');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Document generation failed:', err);
    alert('Failed to generate document. Check console.');
  }
}
