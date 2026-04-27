// CaterEase — App Entry Point

import { initRouter, route } from './router.js';
import { getLanguage } from './store.js';
import { renderHome } from './pages/home.js';
import { renderMenu } from './pages/menu.js';
import { renderMenuItems } from './pages/menuItems.js';
import { renderMenuReview } from './pages/menuReview.js';
import { renderSettings } from './pages/settings.js';
import { renderHistory } from './pages/history.js';
import { renderIngredients } from './pages/ingredients.js';

// Session state
window.__caterease = {
  eventHeader: { date: '', location: '', persons: '' },
  selections: {},
  editingEventId: null,
  lang: getLanguage(),
};

// Register routes
route('/home', renderHome);
route('/menu', renderMenu);
route('/menu/items', renderMenuItems);
route('/menu/review', renderMenuReview);
route('/settings', renderSettings);
route('/history', renderHistory);
route('/ingredients', renderIngredients);

document.addEventListener('DOMContentLoaded', () => {
  initRouter();
  if (window.lucide) lucide.createIcons();
});
