/* ============================================
   API.JS - Kết nối Backend thật (Spring Boot)
   Connected to Backend API at http://localhost:8081
   ============================================ */

const API_BASE = 'http://localhost:8081/api';

// ---- Hàm gọi API dùng chung ----
async function apiFetch(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    if (!response.ok) throw new Error(`Lỗi API: ${response.status}`);
    return response.json();
  } catch (error) {
    console.error('Lỗi kết nối API:', error);
    throw error;
  }
}

// ============ CÁC HÀM XỬ LÝ DỮ LIỆU THẬT ============

/** 1. Đăng nhập (Kiểm tra trong DB) */
async function login(username, password) {
  try {
    const user = await apiFetch(`/users/search/${username}`);
    // PasswordHash trong DB hiện đang lưu text thuần (ví dụ: 123456)
    if (user && user.passwordHash === password) {
      localStorage.setItem('user', JSON.stringify(user));
      return { success: true, user };
    }
    return { success: false, message: 'Sai mật khẩu!' };
  } catch (error) {
    return { success: false, message: 'Tài khoản không tồn tại!' };
  }
}

/** 2. Bệnh nhân */
async function fetchPatients() {
  try {
    const res = await apiFetch('/patients?page=0&size=100');
    return res.content || res;
  } catch (error) {
    return [];
  }
}

async function createPatient(data) {
  return await apiFetch('/patients', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

async function updatePatient(id, data) {
  return await apiFetch(`/patients/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

async function deletePatient(id) {
  await apiFetch(`/patients/${id}`, { method: 'DELETE' });
  return { success: true };
}

/** 3. Bác sĩ */
async function fetchDoctors() {
  try {
    const res = await apiFetch('/doctors?page=0&size=100');
    return res.content || res;
  } catch (error) {
    return [];
  }
}

/** 4. Lịch hẹn (Mapping data từ Object sang UI Model) */
async function fetchAppointments() {
  try {
    const res = await apiFetch('/appointments?page=0&size=100');
    const data = res.content || res;
    return data.map(item => ({
      id: item.id,
      patientName: item.patient?.name || 'N/A',
      doctorName: item.doctor?.name || 'N/A',
      date: item.dateTime ? new Date(item.dateTime).toLocaleDateString('vi-VN') : '—',
      time: item.dateTime ? new Date(item.dateTime).toLocaleTimeString('vi-VN', {hour:'2-digit', minute:'2-digit'}) : '—',
      status: (item.status || 'pending').toLowerCase()
    }));
  } catch (error) {
    return [];
  }
}

/** 5. Dashboard Stats (Lấy từ dữ liệu thật) */
async function fetchDashboardStats() {
  try {
    const [p, d, a] = await Promise.all([
      fetchPatients(),
      fetchDoctors(),
      fetchAppointments()
    ]);
    return {
      totalPatients: p.length,
      totalDoctors: d.length,
      appointmentsToday: a.length,
      medicines: 0
    };
  } catch (error) {
    return { totalPatients: 0, totalDoctors: 0, appointmentsToday: 0, medicines: 0 };
  }
}

/** 6. Người dùng */
async function fetchUsers() {
  try {
    const res = await apiFetch('/users?page=0&size=100');
    return res.content || res;
  } catch (error) {
    return [];
  }
}

// Các hàm khác tạm thời trả về rỗng vì Backend chưa làm
async function fetchMedicines() { return []; }
async function fetchPrescriptions() { return []; }
async function fetchReports() { return []; }
async function fetchMedicalRecords() { return []; }
async function fetchChatSessions() { return []; }
async function sendChatMessage() { return { text: 'AI chưa kết nối', from: 'AI' }; }

