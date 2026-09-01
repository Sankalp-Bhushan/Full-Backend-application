const modalId = 'service-providers-modal';
const providerBaseUrl = item => { const instance = Array.isArray(item?.instance) ? item.instance[0] : item?.instance; if (!instance?.port) return ''; return `http://localhost:${instance.port}`; };

async function openProviders() {
  if (document.getElementById(modalId)) return;
  const modal = document.createElement('div');
  modal.id = modalId;
  modal.className = 'providers-overlay';
  modal.innerHTML = '<section class="providers-modal" role="dialog" aria-modal="true"><header><div><p>PLATFORM OBSERVABILITY</p><h2>Service providers</h2><span>Live registrations from Eureka</span></div><button aria-label="Close">×</button></header><div class="providers-grid"><p class="providers-loading">Loading Eureka registrations...</p></div></section>';
  modal.addEventListener('click', event => { if (event.target === modal || event.target.closest('header button')) modal.remove(); });
  document.body.append(modal);
  try {
    const auth = JSON.parse(sessionStorage.getItem('biteAuth') || '{}');
    const response = await fetch('http://localhost:8080/eureka/apps', { headers: { Accept: 'application/json', Authorization: `Bearer ${auth.token || ''}` } });
    if (!response.ok) throw new Error(`Eureka request failed (${response.status})`);
    const payload = await response.json();
    const registrations = payload?.applications?.application || [];
    const entries = (Array.isArray(registrations) ? registrations : [registrations]).filter(item => item?.name);
    const unique = [...new Map(entries.map(item => [item.name, item])).values()].sort((a, b) => a.name.localeCompare(b.name));
    modal.querySelector('.providers-grid').innerHTML = unique.length
      ? unique.map((item, index) => { const instance = Array.isArray(item.instance) ? item.instance[0] : item.instance; return `<article class="provider-card provider-${index % 5}" data-base-url="${providerBaseUrl(item)}"><span>● ${String(instance?.status || 'UP')}</span><h3>${item.name}</h3><p>Registered in Eureka</p><button>View endpoints →</button></article>`; }).join('')
      : '<p class="providers-empty">Eureka is reachable, but no applications are registered.</p>';
  } catch (error) { modal.querySelector('.providers-grid').innerHTML = `<p class="providers-error">${error.message}. Confirm Eureka and the Gateway are running.</p>`; }
}

document.addEventListener('click', event => { const button = event.target.closest('button'); if (button?.textContent?.includes('Service providers')) { event.preventDefault(); event.stopImmediatePropagation(); openProviders(); } }, true);
