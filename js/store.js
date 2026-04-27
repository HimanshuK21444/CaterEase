// CaterEase — localStorage Store (Bilingual)

import { DEFAULT_SECTIONS } from './data.js';

const KEYS = {
  sections: 'caterease_sections',
  events: 'caterease_events',
  language: 'caterease_language',
};

// ---------- Language ----------

export function getLanguage() {
  return localStorage.getItem(KEYS.language) || 'en';
}

export function setLanguage(lang) {
  localStorage.setItem(KEYS.language, lang);
}

// ---------- Helpers ----------

/** Get display name for a section */
export function sectionName(sec, lang) {
  if (lang === 'hi' && sec.nameHi) return sec.nameHi;
  return sec.name;
}

/** Get display name for an item */
export function itemName(item, lang) {
  if (typeof item === 'string') return item; // legacy
  if (lang === 'hi' && item.hi) return item.hi;
  return item.en;
}

/** Get the English key for an item (used in selections) */
export function itemKey(item) {
  return typeof item === 'string' ? item : item.en;
}

/** Find an item object in a section by its English key */
export function findItem(section, enKey) {
  return section.items.find(it => itemKey(it) === enKey) || { en: enKey, hi: enKey };
}

// ---------- Migration ----------

function migrateData(sections) {
  return sections.map(sec => ({
    ...sec,
    nameHi: sec.nameHi || sec.name,
    items: sec.items.map(it =>
      typeof it === 'string' ? { en: it, hi: it } : it
    ),
  }));
}

// ---------- Sections CRUD ----------

export function getSections() {
  const raw = localStorage.getItem(KEYS.sections);
  if (!raw) {
    saveSections(DEFAULT_SECTIONS);
    return structuredClone(DEFAULT_SECTIONS);
  }
  const parsed = JSON.parse(raw);
  const migrated = migrateData(parsed);
  // Save migrated if changed
  if (JSON.stringify(parsed) !== JSON.stringify(migrated)) {
    saveSections(migrated);
  }
  return migrated;
}

export function saveSections(sections) {
  localStorage.setItem(KEYS.sections, JSON.stringify(sections));
}

export function addSection(name, nameHi, icon = 'folder') {
  const sections = getSections();
  const id = name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now();
  const newSection = { id, name, nameHi: nameHi || name, icon, items: [] };
  sections.push(newSection);
  saveSections(sections);
  return newSection;
}

export function updateSection(sectionId, updates) {
  const sections = getSections();
  const section = sections.find(s => s.id === sectionId);
  if (section) {
    if (updates.name !== undefined) section.name = updates.name;
    if (updates.nameHi !== undefined) section.nameHi = updates.nameHi;
    if (updates.icon !== undefined) section.icon = updates.icon;
    saveSections(sections);
  }
}

export function deleteSection(sectionId) {
  saveSections(getSections().filter(s => s.id !== sectionId));
}

export function addMenuItem(sectionId, en, hi) {
  const sections = getSections();
  const section = sections.find(s => s.id === sectionId);
  if (section) {
    section.items.push({ en, hi: hi || en });
    saveSections(sections);
  }
}

export function updateMenuItem(sectionId, itemIndex, en, hi) {
  const sections = getSections();
  const section = sections.find(s => s.id === sectionId);
  if (section && itemIndex >= 0 && itemIndex < section.items.length) {
    section.items[itemIndex] = { en, hi: hi || en };
    saveSections(sections);
  }
}

export function deleteMenuItem(sectionId, itemIndex) {
  const sections = getSections();
  const section = sections.find(s => s.id === sectionId);
  if (section && itemIndex >= 0 && itemIndex < section.items.length) {
    section.items.splice(itemIndex, 1);
    saveSections(sections);
  }
}

// ---------- Events CRUD ----------

export function getEvents() {
  return JSON.parse(localStorage.getItem(KEYS.events) || '[]');
}

export function saveEvent(event) {
  const events = getEvents();
  if (event.id) {
    const idx = events.findIndex(e => e.id === event.id);
    if (idx !== -1) events[idx] = { ...events[idx], ...event, updatedAt: new Date().toISOString() };
  } else {
    event.id = 'evt-' + Date.now();
    event.createdAt = new Date().toISOString();
    event.updatedAt = event.createdAt;
    events.unshift(event);
  }
  localStorage.setItem(KEYS.events, JSON.stringify(events));
  return event;
}

export function getEvent(id) {
  return getEvents().find(e => e.id === id) || null;
}

export function deleteEvent(id) {
  localStorage.setItem(KEYS.events, JSON.stringify(getEvents().filter(e => e.id !== id)));
}

export function exportAllData() {
  return JSON.stringify({ sections: getSections(), events: getEvents(), exportedAt: new Date().toISOString() }, null, 2);
}
