const modalId = 'service-endpoints-modal';
const serviceSlug = name => name.toLowerCase().replace(/-service$/, '');
const fallbackPorts = { auth: 8092, config: 8888, users: 8082, restaurants: 8083, menus: 8084, orders: 8085, deliveries: 8086, notifications: 8087, sms: 8088 };
const docsSlug = slug => ({ user: 'users', restaurant: 'restaurants', menu: 'menus', order: 'orders', delivery: 'deliveries', notification: 'notifications' }[slug] || slug);
const openApiPathFor = service => `/api/openapi/${docsSlug(serviceSlug(service))}`;
const openApiDocuments = new Map();
const swaggerDocumentFor = (service, document) => {
  const assets = '/webjars/swagger-ui';
  const serializedDocument = JSON.stringify(document).replace(/</g, '\\u003c');
  return `<!doctype html><html><head><meta charset="UTF-8"><link rel="stylesheet" href="${assets}/swagger-ui.css"><style>html,body,#swagger-ui{margin:0;min-height:100%}</style></head><body><div id="swagger-ui"></div><script src="${assets}/swagger-ui-bundle.js"></script><script src="${assets}/swagger-ui-standalone-preset.js"></script><script>const spec=${serializedDocument};spec.servers=[{url:window.parent.location.origin}];window.ui=SwaggerUIBundle({spec,dom_id:'#swagger-ui',deepLinking:true,docExpansion:'full',tryItOutEnabled:true,validatorUrl:null,requestInterceptor:request=>{try{const auth=JSON.parse(window.parent.sessionStorage.getItem('biteAuth')||'{}');request.headers=request.headers||{};if(auth.token)request.headers.Authorization='Bearer '+auth.token;}catch(_){}return request;},presets:[SwaggerUIBundle.presets.apis,SwaggerUIStandalonePreset],plugins:[SwaggerUIBundle.plugins.DownloadUrl],layout:'StandaloneLayout'});</script></body></html>`;
};
const singleOperationDocument = (document, path, method) => {
  const pathItem = document?.paths?.[path];
  const operation = pathItem?.[method];
  if (!operation) return null;
  const filteredPathItem = { [method]: operation };
  if (pathItem.parameters) filteredPathItem.parameters = pathItem.parameters;
  const filteredDocument = { ...document, paths: { [path]: filteredPathItem } };
  if (Array.isArray(document.tags) && Array.isArray(operation.tags)) {
    filteredDocument.tags = document.tags.filter(tag => operation.tags.includes(tag.name));
  }
  return filteredDocument;
};

function openEndpoints(service, baseUrl = '') {
  const port = fallbackPorts[serviceSlug(service)] || 8080;
  const slug = serviceSlug(service);
  const swaggerUrl = slug === 'api-gateway'
    ? 'http://localhost:8080/swagger-ui.html?url=/api/openapi/api-gateway'
    : `/api/swagger/${slug}/swagger-ui/index.html`;
  const modal = document.createElement('div');
  modal.id = modalId;
  modal.className = 'endpoints-overlay';
  modal.innerHTML = `<section class="endpoints-modal" role="dialog" aria-modal="true"><header><div><p>LIVE OPENAPI DOCUMENTATION</p><h2>${service}</h2><span class="endpoint-status">Loading /v3/api-docs...</span></div><button aria-label="Close">×</button></header><div class="endpoint-list"><p class="endpoint-loading">Fetching the service's live OpenAPI document...</p></div></section>`;
  modal.addEventListener('click', event => { if (event.target === modal || event.target.closest('header button')) modal.remove(); });
  document.body.append(modal);

  (async () => {
    try {
      const auth = JSON.parse(sessionStorage.getItem('biteAuth') || '{}');
      const response = await fetch(`http://localhost:8080/api/openapi/${serviceSlug(service)}`, { headers: { Accept: 'application/json', Authorization: `Bearer ${auth.token || ''}` } });
      if (!response.ok) throw new Error(`OpenAPI request failed (${response.status})`);
      const doc = await response.json();
      openApiDocuments.set(service, doc);
      const rows = Object.entries(doc.paths || {}).flatMap(([path, operations]) => Object.entries(operations)
        .filter(([method]) => ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'].includes(method))
        .map(([method, operation]) => ({ method: method.toUpperCase(), path, summary: operation.summary || operation.description || '' })));
      modal.querySelector('.endpoint-status').textContent = `${rows.length} live endpoints from /v3/api-docs`;
      modal.querySelector('.endpoint-list').innerHTML = rows.length
        ? rows.map(row => `<a class="endpoint-row" href="${swaggerUrl}" data-method="${row.method.toLowerCase()}" data-openapi-path="${encodeURIComponent(row.path)}" title="Open ${service} Swagger UI"><b class="method-${row.method.toLowerCase()}">${row.method}</b><code>${row.path}</code><span>${row.summary || 'OpenAPI operation'} ›</span></a>`).join('')
        : '<p class="endpoint-empty">The service returned a valid OpenAPI document, but it contains no paths.</p>';
    } catch (error) {
      modal.querySelector('.endpoint-status').textContent = 'OpenAPI unavailable';
      modal.querySelector('.endpoint-list').innerHTML = `<p class="endpoint-error">${error.message}. This service may not expose Springdoc at /v3/api-docs.</p>`;
    }
  })();
}

function showSwaggerInOverlay(event) {
  const row = event.target.closest('.endpoint-row');
  if (!row) return;
  event.preventDefault();
  const modal = document.getElementById(modalId);
  if (!modal) return;
  const section = modal.querySelector('.endpoints-modal');
  const header = section.querySelector('header');
  const status = header.querySelector('.endpoint-status');
  const service = header.querySelector('h2').textContent;
  const method = row.dataset.method;
  const path = decodeURIComponent(row.dataset.openapiPath || '');
  const openApiDocument = openApiDocuments.get(service);
  const filteredDocument = singleOperationDocument(openApiDocument, path, method);
  const list = section.querySelector('.endpoint-list');
  if (!filteredDocument) {
    list.innerHTML = '<p class="endpoint-error">The selected OpenAPI operation is no longer available. Return to the endpoint list and refresh it.</p>';
    return;
  }
  list.innerHTML = `<div class="swagger-toolbar"><button type="button" class="swagger-back">← Back to endpoints</button></div><iframe class="swagger-frame" title="${service} Swagger UI"></iframe>`;
  status.remove();
  section.classList.add('swagger-open');
  const frame = list.querySelector('.swagger-frame');
  frame.srcdoc = swaggerDocumentFor(service, filteredDocument);
  list.querySelector('.swagger-back').addEventListener('click', () => { modal.remove(); openEndpoints(service); });
}

document.addEventListener('click', event => {
  if (event.target.closest('.endpoint-row')) { showSwaggerInOverlay(event); return; }
  const button = event.target.closest('.provider-card button');
  if (!button) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const card = button.closest('.provider-card');
  openEndpoints(card.querySelector('h3').textContent, card.dataset.baseUrl || '');
}, true);
