/* ============================================
   MEDICAL-RECORD.JS
   Load thông tin bệnh nhân từ URL params
   ============================================ */

document.addEventListener('DOMContentLoaded', async () => {
  // Lấy patientId từ URL: medical-record.html?id=1
  const params = new URLSearchParams(window.location.search);
  const patientId = parseInt(params.get('id')) || 1;

  // Load và hiển thị thông tin bệnh nhân
  await loadPatientInfo(patientId);

  // Load medical records
  const records = await fetchMedicalRecords(patientId);
  renderMedicalHistory(records);

  // Load vào bảng Medical Record Timeline
  renderTable('medical-history-body', records, [
    { key: 'date', label: 'Ngày' },
    {
      key: 'doctor', label: 'Bác sĩ', render: r =>
        `<span style="display:inline-flex;align-items:center;gap:5px;">
        <span style="width:24px;height:24px;border-radius:50%;background:var(--primary-soft);color:var(--primary);display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;">
          ${r.doctor.replace('Dr. ', '').charAt(0)}
        </span>
        ${r.doctor}
      </span>`
    },
    {
      key: 'diagnosis', label: 'Chẩn đoán', render: r =>
        `<span class="badge badge-primary" style="font-size:11px;">${r.diagnosis}</span>`
    },
  ]);

  // Load prescriptions
  const rxs = await fetchPrescriptions();
  renderTable('rx-history-body', rxs, [
    {
      key: 'medicineName', render: r =>
        `<span style="font-weight:600;">💊 ${r.medicineName}</span>`
    },
    {
      key: 'dosage', render: r =>
        `<span class="badge badge-success">${r.dosage}</span>`
    },
    { key: 'frequency' },
    {
      key: 'note', render: r =>
        `<span style="color:var(--text-muted);font-size:12px;">${r.note || '—'}</span>`
    },
  ]);

  // Tab switching
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const panel = document.getElementById(`tab-${btn.dataset.tab}`);
      if (panel) panel.classList.add('active');
    });
  });
});

/* Load và hiển thị thông tin bệnh nhân từ API */
async function loadPatientInfo(patientId) {
  const patients = await fetchPatients();
  const patient = patients.find(p => p.id === patientId);

  if (!patient) return;

  // Cập nhật page title
  const titleEl = document.querySelector('.page-header p');
  if (titleEl) titleEl.textContent = `Hồ Sơ: ${patient.name}`;

  // Cập nhật avatar initials
  const avatarEl = document.getElementById('patient-avatar');
  if (avatarEl) {
    avatarEl.textContent = patient.name
      .trim().split(' ')
      .map(w => w[0]).slice(-2).join('').toUpperCase();
  }

  // Cập nhật tên trong header card
  const nameEl = document.querySelector('.patient-info-name');
  if (nameEl) nameEl.textContent = patient.name;

  // Cập nhật các trường thông tin
  const fields = {
    'info-name': patient.name,
    'info-gender': patient.gender === 'Nam' ? 'Male' : patient.gender === 'Nữ' ? 'Female' : patient.gender,
    'info-age': patient.age || '—',
    'info-phone': patient.phone || '—',
    'info-address': patient.address || '—',
    'info-diagnosis': patient.diagnosis || '—',
  };

  Object.entries(fields).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });
}

/* Render timeline bệnh án đẹp */
function renderMedicalHistory(records) {
  const container = document.getElementById('medical-history-list');
  if (!container) return;

  if (!records || records.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:40px;color:var(--text-muted);">
        <div style="font-size:36px;margin-bottom:10px;">📋</div>
        <div style="font-weight:600;margin-bottom:4px;">Chưa có lịch sử khám bệnh</div>
        <div style="font-size:12px;">Các lần khám sẽ hiển thị ở đây</div>
      </div>`;
    return;
  }

  container.innerHTML = `<div class="timeline">${records.map(r => `
      <div class="timeline-item">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <div class="timeline-date">${r.date} — ${r.doctor}</div>
          <div class="timeline-title">${r.diagnosis}</div>
          ${r.notes ? `<div class="timeline-desc">${r.notes}</div>` : ''}
          <span class="timeline-doctor">
            <svg width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
            ${r.doctor}
          </span>
        </div>
      </div>
    `).join('')
    }</div>`;
}