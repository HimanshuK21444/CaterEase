// CaterEase — History Page

import { getEvents, deleteEvent, getEvent, getSections } from '../store.js';
import { navigate } from '../router.js';

export function renderHistory(container) {
  function render() {
    const events = getEvents();

    container.innerHTML = `
      <div class="page-header">
        <h1>Event History</h1>
        <p>All your past events are saved here. View, edit, or reprint any event.</p>
      </div>

      ${events.length === 0 ? `
        <div class="empty-state">
          <i data-lucide="calendar-x"></i>
          <p>No events saved yet.</p>
          <a href="#/menu" class="btn btn-primary" style="margin-top:var(--space-md);">Create First Menu</a>
        </div>
      ` : `
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Location</th>
                <th>Persons</th>
                <th>Items</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${events.map(evt => {
                const totalItems = evt.selections
                  ? Object.values(evt.selections).reduce((sum, arr) => sum + arr.length, 0)
                  : 0;
                return `
                  <tr>
                    <td>${evt.date || '—'}</td>
                    <td>${evt.location || '—'}</td>
                    <td>${evt.persons || '—'}</td>
                    <td><span class="badge">${totalItems}</span></td>
                    <td>
                      <div class="action-bar" style="gap:4px;">
                        <button class="btn btn-ghost btn-sm" data-edit="${evt.id}" title="Edit & Reuse"><i data-lucide="pencil"></i></button>
                        <button class="btn btn-ghost btn-sm" data-delete="${evt.id}" title="Delete" style="color:var(--color-danger);"><i data-lucide="trash-2"></i></button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `}
    `;

    if (window.lucide) lucide.createIcons();

    // Edit event → load into session state and go to menu
    container.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-edit');
        const evt = getEvent(id);
        if (evt) {
          const state = window.__caterease;
          state.eventHeader = {
            date: evt.date || '',
            location: evt.location || '',
            persons: evt.persons || '',
          };
          state.selections = evt.selections ? { ...evt.selections } : {};
          state.editingEventId = evt.id;
          navigate('/menu');
        }
      });
    });

    // Delete event
    container.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-delete');
        if (confirm('Delete this event? This cannot be undone.')) {
          deleteEvent(id);
          render();
        }
      });
    });
  }

  render();
}
