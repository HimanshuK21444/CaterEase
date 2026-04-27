// CaterEase — Hash Router

const routes = {};
let currentCleanup = null;

/**
 * Register a route handler.
 * @param {string} path — e.g. '/home', '/menu', '/menu/items'
 * @param {Function} handler — receives (containerEl, params)
 */
export function route(path, handler) {
  routes[path] = handler;
}

/**
 * Navigate to a hash route.
 * @param {string} hash — e.g. '#/home' or '/home'
 */
export function navigate(hash) {
  if (!hash.startsWith('#')) hash = '#' + hash;
  window.location.hash = hash;
}

/**
 * Parse the current hash into path and query params.
 */
function parseHash() {
  const raw = window.location.hash.slice(1) || '/home';
  const [path, queryString] = raw.split('?');
  const params = {};
  if (queryString) {
    queryString.split('&').forEach(pair => {
      const [key, value] = pair.split('=');
      params[decodeURIComponent(key)] = decodeURIComponent(value || '');
    });
  }
  return { path, params };
}

/**
 * Resolve and render the current route.
 */
function resolve() {
  const { path, params } = parseHash();
  const container = document.getElementById('page-content');
  if (!container) return;

  // Run cleanup for previous page if any
  if (currentCleanup && typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }

  // Clear content
  container.innerHTML = '';

  // Find matching handler
  const handler = routes[path];
  if (handler) {
    const cleanup = handler(container, params);
    if (typeof cleanup === 'function') {
      currentCleanup = cleanup;
    }
  } else {
    // Fallback: try to match a prefix (e.g. /history/edit/:id)
    const matchingKey = Object.keys(routes).find(key => {
      if (key.includes(':')) {
        const regex = new RegExp('^' + key.replace(/:[^/]+/g, '([^/]+)') + '$');
        return regex.test(path);
      }
      return false;
    });

    if (matchingKey) {
      const regex = new RegExp('^' + matchingKey.replace(/:[^/]+/g, '([^/]+)') + '$');
      const match = path.match(regex);
      const paramNames = [...matchingKey.matchAll(/:([^/]+)/g)].map(m => m[1]);
      paramNames.forEach((name, i) => {
        params[name] = match[i + 1];
      });
      const cleanup = routes[matchingKey](container, params);
      if (typeof cleanup === 'function') {
        currentCleanup = cleanup;
      }
    } else {
      container.innerHTML = `
        <div class="empty-state">
          <p>Page not found</p>
          <a href="#/home" class="btn btn-primary" style="margin-top:16px">Go Home</a>
        </div>
      `;
    }
  }

  // Update active nav link
  updateActiveNav(path);
}

/**
 * Highlight the active nav link.
 */
function updateActiveNav(path) {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    const route = link.getAttribute('data-route');
    if (route && path.startsWith('/' + route)) {
      link.classList.add('active');
    }
  });
}

/**
 * Initialize the router.
 */
export function initRouter() {
  window.addEventListener('hashchange', resolve);
  // Initial resolve
  if (!window.location.hash) {
    window.location.hash = '#/home';
  } else {
    resolve();
  }
}
