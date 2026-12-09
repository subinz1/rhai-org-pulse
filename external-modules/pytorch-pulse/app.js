(function () {
  'use strict';

  const documentElement = document.documentElement;
  const query = new URLSearchParams(window.location.search);
  let snapshot;
  const reports = [
    { version: '2.11', label: 'PyTorch 2.11.0', path: 'reports/release_report_torch_2_11.html' },
    { version: '2.12', label: 'PyTorch 2.12.0', path: 'reports/release_report_torch_2_12.html' },
    { version: '2.12.1', label: 'PyTorch 2.12.1', path: 'reports/release_report_torch_2_12_1.html' },
    { version: '2.13', label: 'PyTorch 2.13.0', path: 'reports/release_report_torch_2_13.html' },
    { version: '2.14', label: 'PyTorch 2.14.0', path: 'reports/release_report_torch_2_14.html' },
    { version: '2.14.1', label: 'PyTorch 2.14.1', path: 'reports/release_report_torch_2_14_1.html' },
    { version: '2.15', label: 'PyTorch 2.15.0', path: 'reports/release_report_torch_2_15.html' },
  ];

  function applyTheme(theme) {
    if (theme === 'dark' || theme === 'light') {
      documentElement.dataset.theme = theme;
    }
  }

  applyTheme(query.get('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  window.addEventListener('message', (event) => {
    if (event.data?.type === 'theme-change') {
      applyTheme(event.data.theme);
    }
  });

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function statusLabel(status) {
    return status === 'candidate' ? 'Candidate source' : 'Planned';
  }

  function statusClass(status) {
    return status === 'candidate' ? 'badge-candidate' : 'badge-planned';
  }

  function setText(id, value) {
    document.getElementById(id).textContent = value;
  }

  function renderDomains(domains) {
    const grid = document.getElementById('domain-grid');
    grid.replaceChildren();

    for (const domain of domains) {
      const card = element('article', 'domain-card');
      const top = element('div', 'domain-card-top');
      const heading = element('h3', null, domain.name);
      const badge = element('span', `badge ${statusClass(domain.status)}`, statusLabel(domain.status));
      top.append(heading, badge);
      card.append(
        top,
        element('p', 'domain-description', domain.description),
        element('p', 'source-label', 'Source of truth'),
        element('p', 'source-name', domain.source),
        element('p', 'domain-detail', domain.detail)
      );
      grid.append(card);
    }
  }

  function renderActions(actions) {
    const list = document.getElementById('action-list');
    list.replaceChildren();

    for (const action of actions) {
      const item = document.createElement('li');
      const copy = document.createElement('div');
      copy.append(element('strong', null, action.title), element('p', null, action.detail));
      item.append(copy, element('span', 'action-domain', action.domain));
      list.append(item);
    }
  }

  function renderSources(sources) {
    const list = document.getElementById('source-list');
    list.replaceChildren();

    for (const source of sources) {
      const item = document.createElement('li');
      const copy = document.createElement('div');
      copy.append(element('strong', null, source.name), element('p', null, source.role));
      item.append(copy, element('span', `badge ${statusClass(source.status)}`, statusLabel(source.status)));
      list.append(item);
    }
  }

  function renderSnapshot(nextSnapshot) {
    snapshot = nextSnapshot;
    const domains = Array.isArray(snapshot.domains) ? snapshot.domains : [];
    const candidates = domains.filter((domain) => domain.status === 'candidate').length;
    const planned = domains.filter((domain) => domain.status === 'planned').length;

    setText('page-title', snapshot.title || 'PyTorch operational workspace');
    setText('page-description', snapshot.description || 'No description is available for this module.');
    setText('domain-count', String(domains.length));
    setText('candidate-count', String(candidates));
    setText('planned-count', String(planned));
    setText('mode-badge', snapshot.mode === 'fixture' ? 'Fixture' : 'Snapshot');
    document.getElementById('mode-badge').className = `badge ${snapshot.mode === 'fixture' ? 'badge-fixture' : 'badge-candidate'}`;
    setText('generated-at', snapshot.generatedAt ? `Published ${new Date(snapshot.generatedAt).toLocaleString()}` : 'Integration fixture');

    renderDomains(domains);
    renderActions(Array.isArray(snapshot.actions) ? snapshot.actions : []);
    renderSources(Array.isArray(snapshot.sources) ? snapshot.sources : []);
    renderRoute();
  }

  function findReport(version) {
    return reports.find((report) => report.version === version) || reports[reports.length - 1];
  }

  function renderReportList(selectedVersion) {
    const list = document.getElementById('report-list');
    list.replaceChildren();

    for (const report of reports) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'report-option';
      button.dataset.reportVersion = report.version;
      button.setAttribute('aria-pressed', String(report.version === selectedVersion));
      button.append(element('span', 'report-option-version', report.version), element('span', 'report-option-label', report.label));
      if (report === reports[reports.length - 1]) {
        button.append(element('span', 'report-option-latest', 'Latest report'));
      }
      button.addEventListener('click', () => {
        window.location.hash = `reports/${report.version}`;
      });
      list.append(button);
    }
  }

  function renderRoute() {
    const [view, selectedVersion] = window.location.hash.replace(/^#/, '').split('/');
    const reportsView = view === 'reports';
    const report = findReport(selectedVersion);

    document.querySelector('[data-view-panel="overview"]').hidden = reportsView;
    document.querySelector('[data-view-panel="reports"]').hidden = !reportsView;
    document.body.classList.toggle('showing-reports', reportsView);

    for (const link of document.querySelectorAll('[data-view-link]')) {
      const selected = link.dataset.viewLink === (reportsView ? 'reports' : 'overview');
      link.setAttribute('aria-current', selected ? 'page' : 'false');
    }

    const modeBadge = document.getElementById('mode-badge');
    if (reportsView) {
      setText('page-title', 'PyTorch Hermetic Release Reports');
      setText('page-description', 'Published release evidence from the hermetic build pipeline, retained as original documents.');
      setText('mode-badge', 'Published evidence');
      modeBadge.className = 'badge badge-report';
      setText('generated-at', 'Read-only document collection');
    } else if (snapshot) {
      setText('page-title', snapshot.title || 'PyTorch Engineering');
      setText('page-description', snapshot.description || 'No description is available for this module.');
      setText('mode-badge', snapshot.mode === 'fixture' ? 'Fixture' : 'Snapshot');
      modeBadge.className = `badge ${snapshot.mode === 'fixture' ? 'badge-fixture' : 'badge-candidate'}`;
      setText('generated-at', snapshot.generatedAt ? `Published ${new Date(snapshot.generatedAt).toLocaleString()}` : 'Integration fixture');
    }

    if (!reportsView) return;

    const frame = document.getElementById('report-frame');
    const openLink = document.getElementById('report-open');
    document.getElementById('report-version').textContent = report.label;
    openLink.href = report.path;
    frame.src = report.path;
    renderReportList(report.version);
  }

  async function loadSnapshot() {
    const response = await fetch('data/snapshot.json', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Snapshot request failed (${response.status})`);
    }
    return response.json();
  }

  window.addEventListener('hashchange', renderRoute);
  renderRoute();

  loadSnapshot().then(renderSnapshot).catch((error) => {
    const message = element('p', 'error', `The PyTorch module snapshot could not be loaded: ${error.message}`);
    document.querySelector('.workspace-header').after(message);
  });
})();
