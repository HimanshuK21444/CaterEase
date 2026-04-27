// CaterEase — Home Page

import { getEvents } from '../store.js';
import { navigate } from '../router.js';

export function renderHome(container) {
  const events = getEvents().slice(0, 5);

  container.innerHTML = `
    <div class="page-header" style="text-align:center; padding-top:var(--space-xl);">
      <h1>Welcome to <span style="color:var(--color-accent)">CaterEase</span></h1>
      <p>Your catering business, simplified. Plan menus, track ingredients, and generate professional documents — all in one place.</p>
    </div>

    <div class="section-grid" style="max-width:520px; margin:var(--space-xl) auto; grid-template-columns: repeat(2, 1fr);">
      <div class="card card-clickable category-card" id="home-cta-menu">
        <div class="card-icon">
          <i data-lucide="utensils"></i>
        </div>
        <h3>Wedding Menu</h3>
        <p class="card-count">Plan & generate menus</p>
      </div>
      <div class="card card-clickable category-card" id="home-cta-ingredients">
        <div class="card-icon">
          <i data-lucide="list-checks"></i>
        </div>
        <h3>Ingredients</h3>
        <p class="card-count">Track ingredient lists</p>
      </div>
    </div>

    <div style="max-width:700px; margin:var(--space-2xl) auto 0;">
      <h3 style="margin-bottom:var(--space-md);">Recent Events</h3>
      ${events.length === 0 ? `
        <div class="card" style="text-align:center; padding:var(--space-2xl);">
          <p style="color:var(--color-text-secondary);">No events yet. Create your first menu to get started!</p>
        </div>
      ` : `
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Location</th>
                <th>Persons</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${events.map(evt => `
                <tr>
                  <td>${evt.date || '—'}</td>
                  <td>${evt.location || '—'}</td>
                  <td>${evt.persons || '—'}</td>
                  <td><a href="#/history" class="btn btn-ghost btn-sm">View</a></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;

  // Init Lucide icons in this render
  if (window.lucide) lucide.createIcons();

  // CTA clicks
  container.querySelector('#home-cta-menu').addEventListener('click', () => navigate('/menu'));
  container.querySelector('#home-cta-ingredients').addEventListener('click', () => navigate('/ingredients'));
}
