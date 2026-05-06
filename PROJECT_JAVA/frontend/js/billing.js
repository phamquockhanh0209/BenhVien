/* ============================================
   BILLING.JS
   ============================================ */
document.addEventListener('DOMContentLoaded', async () => {
  const billing = await fetchBilling(1);
  renderBillingItems(billing.items);
  const totalEl = document.getElementById('billing-total');
  if (totalEl) totalEl.textContent = formatCurrency(billing.total);

  document.getElementById('btn-pay')?.addEventListener('click', () => {
    Modal.open('modal-payment');
  });
  document.getElementById('btn-confirm-payment')?.addEventListener('click', () => {
    Modal.close('modal-payment');
    Toast.success('Thanh toán thành công!');
  });
});

function renderBillingItems(items) {
  const container = document.getElementById('billing-items');
  if (!container) return;
  container.innerHTML = items.map(item => `
    <div class="billing-row">
      <span class="item-name">${item.medicineName} — ${item.dosage}</span>
      <span class="item-price">${formatCurrency(50000)}</span>
    </div>
  `).join('');
}
