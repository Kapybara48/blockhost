/**
 * BlockHost - HTML Partial Loader
 * Fetches real .html component and view files into panel.html.
 */

const PANEL_VIEWS = [
  'views/dashboard.html',
  'views/profiles.html',
  'views/scheduler.html',
  'views/players.html',
  'views/config.html',
  'views/files.html',
  'views/backups.html',
  'views/console.html',
  'views/billing.html'
];

async function fetchHtmlPartial(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Nepodařilo se načíst ${path} (HTTP ${response.status})`);
  }
  return response.text();
}

async function loadPanelPartials() {
  const [sidebarHtml, headerHtml, modalsHtml, emptyStateHtml, ...viewsHtml] = await Promise.all([
    fetchHtmlPartial('components/sidebar.html'),
    fetchHtmlPartial('components/header.html'),
    fetchHtmlPartial('components/modals.html'),
    fetchHtmlPartial('components/empty-state.html'),
    ...PANEL_VIEWS.map(fetchHtmlPartial)
  ]);

  const sidebarMount = document.getElementById('sidebar-mount');
  const headerMount = document.getElementById('header-mount');
  const contentArea = document.getElementById('content-area');
  const modalsMount = document.getElementById('modals-mount');

  if (sidebarMount) sidebarMount.outerHTML = sidebarHtml;
  if (headerMount) headerMount.outerHTML = headerHtml;
  if (contentArea) contentArea.innerHTML = [emptyStateHtml, ...viewsHtml].join('\n');
  if (modalsMount) modalsMount.innerHTML = modalsHtml;
}
