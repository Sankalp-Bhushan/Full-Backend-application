const modalId = 'admin-add-user-modal';

function openModal() {
  if (document.getElementById(modalId)) return;
  const modal = document.createElement('div');
  modal.id = modalId;
  modal.className = 'admin-modal-overlay';
  modal.innerHTML = `<section class="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-add-user-title">
    <button class="admin-modal-close" type="button" aria-label="Close add user dialog">×</button>
    <p class="admin-modal-kicker">ADMINISTRATION</p><h2 id="admin-add-user-title">Add a customer</h2>
    <p class="admin-modal-copy">Create a new customer account. Select Rider when adding delivery staff.</p>
    <form><label>Full name<input name="name" required placeholder="Aisha Sharma" /></label><label>Email address<input name="email" type="email" required placeholder="aisha@example.com" /></label><label>Phone number<input name="phone" placeholder="+91 90000 00000" /></label><label>Role<select name="role"><option value="CUSTOMER">Customer</option><option value="RIDER">Rider</option></select></label><p class="admin-modal-result" aria-live="polite"></p><div class="admin-modal-actions"><button type="button" class="admin-cancel">Cancel</button><button type="submit" class="admin-submit">Create customer</button></div></form>
  </section>`;
  const close = () => modal.remove();
  modal.addEventListener('click', event => { if (event.target === modal || event.target.closest('.admin-modal-close,.admin-cancel')) close(); });
  const form = modal.querySelector('form'), role = form.elements.role, submit = form.querySelector('.admin-submit');
  role.addEventListener('change', () => { const label = role.value === 'RIDER' ? 'rider' : 'customer'; modal.querySelector('h2').textContent = `Add a ${label}`; submit.textContent = `Create ${label}`; });
  form.addEventListener('submit', async event => { event.preventDefault(); const auth = JSON.parse(sessionStorage.getItem('biteAuth') || '{}'); const result = modal.querySelector('.admin-modal-result'); submit.disabled = true; submit.textContent = 'Creating…'; try { const response = await fetch('http://localhost:8080/api/users',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${auth.token}`},body:JSON.stringify(Object.fromEntries(new FormData(form)))}); const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.message || 'Unable to create user'); result.textContent = `${data.name} was created as ${data.role}.`; result.className = 'admin-modal-result success'; form.reset(); } catch (error) { result.textContent = error.message; result.className = 'admin-modal-result error'; } finally { submit.disabled = false; submit.textContent = `Create ${role.value === 'RIDER' ? 'rider' : 'customer'}`; } });
  document.body.append(modal); form.elements.name.focus();
}

document.addEventListener('click', event => { const button = event.target.closest('button'); if (button?.textContent?.includes('Add user')) { event.preventDefault(); event.stopImmediatePropagation(); openModal(); } }, true);
