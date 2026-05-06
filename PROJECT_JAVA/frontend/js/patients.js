/* ============================================
   PATIENTS.JS v2
   Full CRUD with pagination, sort, filter
   ============================================ */
let allPatients = [];
let filteredPatients = [];
let editingPatientId = null;
let pendingDeleteId = null;
let currentSort = { col: 'id', dir: 'asc' };
let currentPage = 1;
const PER_PAGE = 8;

document.addEventListener('DOMContentLoaded', async () => {
  showTableSkeleton('patients-body', PER_PAGE, 7);

  allPatients = await fetchPatients();
  applyFilters();

  // Search (debounced)
  document.getElementById('patient-search')?.addEventListener('input', debounce(() => applyFilters(), 250));

  // Gender filter
  document.getElementById('gender-filter')?.addEventListener('change', () => applyFilters());

  // Add patient
  document.getElementById('btn-add-patient')?.addEventListener('click', () => {
    editingPatientId = null;
    clearPatientForm();
    document.getElementById('modal-patient-title').textContent = 'THÊM BỆNH NHÂN MỚI';
    Modal.open('modal-patient');
  });

  // Save patient
  document.getElementById('btn-save-patient')?.addEventListener('click', savePatient);

  // Gender toggle buttons
  document.querySelectorAll('.gender-toggle button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gender-toggle button').forEach(b => {
        b.classList.remove('active');
        b.textContent = b.dataset.gender;
      });
      btn.classList.add('active');
      btn.textContent = '✓ ' + btn.dataset.gender;
    });
  });

  // Column sort
  document.querySelectorAll('th.sortable').forEach(th => {
    th.addEventListener('click', () => {
      const col = th.dataset.col;
      if (currentSort.col === col) {
        currentSort.dir = currentSort.dir === 'asc' ? 'desc' : 'asc';
      } else {
        currentSort = { col, dir: 'asc' };
      }
      // Update sort UI
      document.querySelectorAll('th.sortable').forEach(t => t.classList.remove('sort-asc', 'sort-desc'));
      th.classList.add(currentSort.dir === 'asc' ? 'sort-asc' : 'sort-desc');
      applyFilters();
    });
  });

  // Delete confirm
  document.getElementById('btn-confirm-delete-patient')?.addEventListener('click', async () => {
    if (!pendingDeleteId) return;
    await deletePatient(pendingDeleteId);
    Toast.success('Đã xoá bệnh nhân thành công!');
    Modal.close('modal-delete-patient');
    pendingDeleteId = null;
    allPatients = await fetchPatients();
    applyFilters();
  });
});

function applyFilters() {
  const q = document.getElementById('patient-search')?.value || '';
  const gender = document.getElementById('gender-filter')?.value || '';
  let result = filterTable(q, allPatients, ['name', 'phone', 'diagnosis', 'address']);
  if (gender) result = result.filter(p => p.gender === gender);

  // Sort
  result = [...result].sort((a, b) => {
    let av = a[currentSort.col], bv = b[currentSort.col];
    if (typeof av === 'number') return currentSort.dir === 'asc' ? av - bv : bv - av;
    return currentSort.dir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
  });

  filteredPatients = result;
  const count = document.getElementById('patient-count');
  if (count) count.textContent = `${result.length} bệnh nhân`;
  renderPage(1);
}

function renderPage(page) {
  currentPage = page;
  const sliced = filteredPatients.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  renderTable('patients-body', sliced, [
    { key: 'id' },
    { key: 'name', render: r => `<div class="patient-row-profile">${avatarHtml(r.name)} <span style="font-weight:500;">${r.name}</span></div>` },
    { key: 'age' },
    {
      key: 'gender', render: r => r.gender === 'Nam'
        ? `<span class="badge badge-primary">♂ ${r.gender}</span>`
        : `<span class="badge" style="background:#fce7f3;color:#be185d;">♀ ${r.gender}</span>`
    },
    { key: 'phone', render: r => `<div class="phone-cell"><svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>${r.phone}</div>` },
    { key: 'diagnosis', render: r => `<span style="color:var(--text-secondary);font-size:12px;">${r.diagnosis || '—'}</span>` },
    {
      key: 'actions', render: r => `
      <div class="td-actions">
        <button class="btn btn-icon btn-icon-edit" data-tooltip="Chỉnh sửa" onclick="editPatient(${r.id})">✏️</button>
        <button class="btn btn-icon btn-icon-delete" data-tooltip="Xoá" onclick="confirmDeletePatient(${r.id},'${r.name}')">🗑️</button>
        <a href="medical-record.html?id=${r.id}" class="btn btn-icon" style="background:var(--success-soft);color:var(--success);" data-tooltip="Bệnh án">📋</a>
      </div>` },
  ]);
  renderPagination('patients-pagination', filteredPatients.length, page, PER_PAGE, p => renderPage(p));
}

function clearPatientForm() {
  ['patient-name', 'patient-age', 'patient-phone', 'patient-address', 'patient-diagnosis'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.querySelectorAll('.gender-toggle button').forEach((b, i) => {
    b.classList.toggle('active', i === 0);
    b.textContent = (i === 0 ? '✓ ' : '') + b.dataset.gender;
  });
}

async function savePatient() {
  if (!validateForm({ 'patient-name': 'Vui lòng nhập tên bệnh nhân' })) return;
  const genderBtn = document.querySelector('.gender-toggle button.active');
  const data = {
    name: document.getElementById('patient-name').value.trim(),
    age: document.getElementById('patient-age').value || '',
    gender: genderBtn?.dataset.gender || 'Nam',
    phone: document.getElementById('patient-phone').value || '',
    address: document.getElementById('patient-address').value || '',
    diagnosis: document.getElementById('patient-diagnosis').value || '',
  };
  const btn = document.getElementById('btn-save-patient');
  btn.disabled = true;
  btn.textContent = 'Đang lưu...';
  try {
    if (editingPatientId) {
      await updatePatient(editingPatientId, data);
      Toast.success('Cập nhật bệnh nhân thành công!');
    } else {
      await createPatient(data);
      Toast.success('Thêm bệnh nhân thành công!');
    }
    Modal.close('modal-patient');
    allPatients = await fetchPatients();
    applyFilters();
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/></svg> Lưu`;
  }
}

function editPatient(id) {
  const p = allPatients.find(x => x.id === id);
  if (!p) return;
  editingPatientId = id;
  document.getElementById('modal-patient-title').textContent = 'CẬP NHẬT BỆNH NHÂN';
  document.getElementById('patient-name').value = p.name || '';
  document.getElementById('patient-age').value = p.age || '';
  document.getElementById('patient-phone').value = p.phone || '';
  document.getElementById('patient-address').value = p.address || '';
  document.getElementById('patient-diagnosis').value = p.diagnosis || '';
  document.querySelectorAll('.gender-toggle button').forEach(b => {
    const match = b.dataset.gender === p.gender;
    b.classList.toggle('active', match);
    b.textContent = (match ? '✓ ' : '') + b.dataset.gender;
  });
  Modal.open('modal-patient');
}

function confirmDeletePatient(id, name) {
  pendingDeleteId = id;
  document.getElementById('delete-patient-name').textContent = name;
  Modal.open('modal-delete-patient');
}