/* ============================================
   REPORTS.JS
   ============================================ */
let allReports = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!document.getElementById('reports-body')) return;
  allReports = await fetchReports();
  renderReports(allReports);

  document.getElementById('report-search')?.addEventListener('input', debounce(e => {
    renderReports(filterTable(e.target.value, allReports, ['id','name','type']));
  }, 250));

  document.querySelectorAll('.report-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.report-filter-btn').forEach(b => b.classList.replace('btn-primary','btn-secondary'));
      btn.classList.replace('btn-secondary','btn-primary');
    });
  });
});

function renderReports(data) {
  renderTable('reports-body', data, [
    { key: 'id' },
    { key: 'name' },
    { key: 'type', render: r => `<span class="badge badge-gray">${r.type}</span>` },
    { key: 'date' },
    { key: 'actions', render: () => `
      <div class="td-actions">
        <button class="btn btn-icon" style="background:var(--primary-soft);color:var(--primary);" data-tooltip="Xem PDF">📄</button>
        <button class="btn btn-icon" style="background:var(--success-soft);color:var(--success);" data-tooltip="Xuất Excel">📊</button>
        <button class="btn btn-icon btn-icon-edit" data-tooltip="Chỉnh sửa">✏️</button>
        <button class="btn btn-icon btn-icon-delete" data-tooltip="Xoá">🗑️</button>
      </div>` },
  ]);
}
