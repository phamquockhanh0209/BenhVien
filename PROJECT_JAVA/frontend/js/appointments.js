/* ============================================
   APPOINTMENTS.JS
   ============================================ */
let allAppointments = [];

async function initAppointments() {
  allAppointments = await fetchAppointments();
  renderAppointments(allAppointments);

  document.getElementById('appointment-search')?.addEventListener('input', e => {
    const filtered = filterTable(e.target.value, allAppointments, ['patientName','doctorName','date']);
    renderAppointments(filtered);
  });

  document.getElementById('btn-add-appointment')?.addEventListener('click', () => {
    Modal.open('modal-appointment');
  });

  document.getElementById('btn-save-appointment')?.addEventListener('click', async () => {
    const data = {
      patientName: document.getElementById('apt-patient')?.value || 'Bệnh nhân mới',
      doctorName:  document.getElementById('apt-doctor')?.value || 'Bác sĩ',
      date: document.getElementById('apt-date')?.value || '',
      time: document.getElementById('apt-time')?.value || '',
      status: 'pending',
    };
    await createAppointment(data);
    Toast.success('Đã thêm lịch hẹn!');
    Modal.close('modal-appointment');
    allAppointments = await fetchAppointments();
    renderAppointments(allAppointments);
  });
}

function renderAppointments(data) {
  const statusMap = { done: ['status-done badge','✅ Done'], pending: ['badge badge-warning','⏳ Pending'], cancelled: ['badge badge-danger','❌ Cancelled'] };
  renderTable('appointments-body', data, [
    { key: 'patientName', render: r => `<div class="patient-row-profile">${avatarHtml(r.patientName)} <span>${r.patientName}</span></div>` },
    { key: 'doctorName', render: r => `<div class="patient-row-profile">${avatarHtml(r.doctorName)} <span>${r.doctorName}</span></div>` },
    { key: 'date' },
    { key: 'time' },
    { key: 'status', render: r => { const [cls,lbl] = statusMap[r.status]||['badge badge-gray',r.status]; return `<span class="badge ${cls}">${lbl}</span>`; }},
    { key: 'actions', render: r => `<div class="td-actions"><button class="btn btn-icon btn-icon-edit">✏️</button><button class="btn btn-icon btn-icon-delete" onclick="deleteApt(${r.id})">🗑️</button></div>` },
  ]);
}

async function deleteApt(id) {
  if (!confirm('Xoá lịch hẹn này?')) return;
  await deleteAppointment(id);
  Toast.success('Đã xoá lịch hẹn');
  allAppointments = await fetchAppointments();
  renderAppointments(allAppointments);
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('appointments-body')) initAppointments();
});
