/* ============================================
   CHAT.JS
   ============================================ */
const chatHistory = [
  { from: 'AI', text: 'Xin chào! Tôi có thể giúp gì cho bạn hôm nay?' },
];

document.addEventListener('DOMContentLoaded', async () => {
  renderChatMessages();
  loadChatSessions();

  document.getElementById('chat-send-btn')?.addEventListener('click', sendMessage);
  document.getElementById('chat-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });

  document.getElementById('btn-new-chat')?.addEventListener('click', () => {
    chatHistory.length = 0;
    chatHistory.push({ from: 'AI', text: 'Xin chào! Cuộc trò chuyện mới đã bắt đầu.' });
    renderChatMessages();
  });

  document.getElementById('chat-history-search')?.addEventListener('input', async e => {
    const sessions = await fetchChatSessions();
    const filtered = sessions.filter(s => s.patient.toLowerCase().includes(e.target.value.toLowerCase()));
    renderChatSessions(filtered);
  });
});

async function sendMessage() {
  const input = document.getElementById('chat-input');
  const text = input?.value?.trim();
  if (!text) return;
  chatHistory.push({ from: 'Patient', text });
  input.value = '';
  renderChatMessages();
  // Show typing indicator
  const typingId = 'typing-' + Date.now();
  addTypingIndicator(typingId);
  try {
    const reply = await sendChatMessage(text, chatHistory);
    removeTypingIndicator(typingId);
    chatHistory.push({ from: 'AI', text: reply.text });
    renderChatMessages();
  } catch {
    removeTypingIndicator(typingId);
    Toast.error('Không thể kết nối AI');
  }
}

function renderChatMessages() {
  const container = document.getElementById('chat-messages');
  if (!container) return;
  container.innerHTML = chatHistory.map(msg => `
    <div class="chat-msg ${msg.from === 'AI' ? 'ai' : 'patient'}">
      ${msg.from === 'AI'
        ? `<div class="avatar avatar-sm" style="background:var(--primary);color:#fff;font-size:10px;">AI</div>`
        : `<div class="avatar avatar-sm">P</div>`
      }
      <div class="chat-msg-bubble">
        <strong style="font-size:11px;display:block;margin-bottom:2px;opacity:0.7">${msg.from}:</strong>
        ${msg.text}
      </div>
    </div>
  `).join('');
  container.scrollTop = container.scrollHeight;
}

function addTypingIndicator(id) {
  const container = document.getElementById('chat-messages');
  if (!container) return;
  container.insertAdjacentHTML('beforeend', `
    <div id="${id}" class="chat-msg ai">
      <div class="avatar avatar-sm" style="background:var(--primary);color:#fff;font-size:10px;">AI</div>
      <div class="chat-msg-bubble" style="opacity:0.6">Đang nhập...</div>
    </div>
  `);
  container.scrollTop = container.scrollHeight;
}

function removeTypingIndicator(id) {
  document.getElementById(id)?.remove();
}

async function loadChatSessions() {
  const sessions = await fetchChatSessions();
  renderChatSessions(sessions);
}

function renderChatSessions(sessions) {
  renderTable('chat-sessions-body', sessions, [
    { key: 'id', label: 'Mã hội thoại' },
    { key: 'patient', render: r => `<div class="patient-row-profile">${avatarHtml(r.patient)} <span>${r.patient}</span></div>` },
    { key: 'date' },
    { key: 'type' },
    { key: 'actions', render: r => `
      <div style="display:flex;gap:8px;font-size:12px;">
        <a href="#" style="color:var(--primary)">Xem chi tiết</a>|
        <a href="#" style="color:var(--text-secondary)">Xuất tệp PDF</a>|
        <a href="#" style="color:var(--text-secondary)">Báo cáo</a>|
        <a href="#" style="color:var(--danger)">Xóa</a>
      </div>` },
  ]);
}
