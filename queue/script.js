let currentFilter = 'active';
let myQueueId = null;
let myService = '';

// ── CHECK IF ALREADY IN QUEUE ON PAGE LOAD ──────────
fetch('check_my_queue.php')
  .then(r => r.json())
  .then(data => {
    if (data.in_queue) {
      myQueueId = data.queue_id;
      showTicket({
        position:       data.position,
        service_name:   data.service_name,
        estimated_wait: data.estimated_wait,
        status:         data.status
      });
    }
    loadQueue();
  });

// ── JOIN QUEUE ──────────────────────────────────────
document.getElementById('join-btn').addEventListener('click', () => {
  const serviceEl  = document.getElementById('service-select');
  const serviceId  = serviceEl.value;
  const serviceTxt = serviceEl.options[serviceEl.selectedIndex].text;
  const errorEl    = document.getElementById('join-error');

  errorEl.textContent = '';

  fetch('add_to_queue.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `service_id=${encodeURIComponent(serviceId)}`
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) {
      myQueueId = data.queue_id;
      myService = serviceId ? serviceTxt.split(' (')[0] : 'No preference';

      showTicket({
        position:       data.position,
        service_name:   myService,
        estimated_wait: data.wait_minutes,
        status:         'waiting'
      });

      loadQueue();
    } else {
      errorEl.textContent = data.message || 'Something went wrong.';
    }
  });
});

// ── SHOW TICKET ─────────────────────────────────────
function showTicket({ position, service_name, estimated_wait, status }) {
  document.getElementById('ticket-number').textContent  = '#' + position;
  document.getElementById('ticket-service').textContent = service_name || 'No preference';
  document.getElementById('ticket-wait').textContent    =
    estimated_wait > 0 ? estimated_wait + ' min' : "You're next!";

  document.getElementById('join-card').classList.add('hidden');
  document.getElementById('ticket-card').classList.remove('hidden');

  updateTicketStatusBar(status);
}

// ── LEAVE QUEUE (new ticket btn) ────────────────────
document.getElementById('new-ticket-btn').addEventListener('click', () => {
  if (!myQueueId) { resetToJoin(); return; }

  if (!confirm('Are you sure you want to leave the queue?')) return;

  fetch('remove_from_queue.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `queue_id=${myQueueId}`
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) { myQueueId = null; resetToJoin(); loadQueue(); }
  });
});

function resetToJoin() {
  myQueueId = null;
  document.getElementById('service-select').value = '';
  document.getElementById('ticket-card').classList.add('hidden');
  document.getElementById('join-card').classList.remove('hidden');
  document.getElementById('join-error').textContent = '';
}

// ── FILTERS ────────────────────────────────────────
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    loadQueue();
  });
});

// ── LOAD QUEUE ─────────────────────────────────────
function loadQueue() {
  fetch(`get_queue.php?filter=${currentFilter}`)
    .then(r => r.json())
    .then(data => {
      renderPipeline(data);
      renderTable(data);
      updateMyTicket(data);
    });
}

// ── PIPELINE ────────────────────────────────────────
function renderPipeline(data) {
  const pipe   = document.getElementById('queue-pipeline');
  const active = data.filter(e => e.status !== 'completed').slice(0, 6);

  if (active.length === 0) {
    pipe.innerHTML = '<p class="pipeline-empty"><i class="fas fa-door-open"></i> No one in queue right now</p>';
    return;
  }

  pipe.innerHTML = active.map((entry, i) => {
    const isServing = entry.status === 'serving';
    const isMe      = entry.queue_id == myQueueId;
    return `
      <div class="pipe-step ${isServing ? 'pipe-serving' : ''} ${isMe ? 'pipe-me' : ''}">
        <div class="pipe-avatar">
          ${isServing ? '<i class="fas fa-cut"></i>' : entry.position}
        </div>
        <p class="pipe-name">${truncate(entry.customer_name, 10)}</p>
        ${isMe      ? '<span class="pipe-you">YOU</span>'  : ''}
        ${isServing ? '<span class="pipe-now">NOW</span>'  : ''}
      </div>
      ${i < active.length - 1 ? '<div class="pipe-arrow"><i class="fas fa-chevron-right"></i></div>' : ''}
    `;
  }).join('');
}

// ── TABLE (no action buttons for customers) ─────────
function renderTable(data) {
  const tbody = document.getElementById('queue-tbody');

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="q-empty"><i class="fas fa-coffee"></i> Queue is empty</td></tr>`;
    return;
  }

  const statusClass = { waiting: 'badge-waiting', serving: 'badge-serving', completed: 'badge-done' };
  const statusLabel = {
    waiting:   '<i class="fas fa-hourglass-half"></i> Waiting',
    serving:   '<i class="fas fa-cut"></i> In Service',
    completed: '<i class="fas fa-check"></i> Done'
  };

  tbody.innerHTML = data.map(entry => {
    const isMe = entry.queue_id == myQueueId;
    const wait = entry.estimated_wait > 0
      ? `~${entry.estimated_wait} min`
      : (entry.status === 'serving' ? '<span class="now-text">Now!</span>' : '—');

    return `
      <tr class="${isMe ? 'my-row' : ''} ${entry.status === 'serving' ? 'serving-row' : ''}">
        <td><span class="pos-badge">${entry.position}</span></td>
        <td>
          <span class="customer-name">${escHtml(entry.customer_name)}</span>
          ${isMe ? '<span class="you-tag">You</span>' : ''}
        </td>
        <td>${entry.service_name ? escHtml(entry.service_name) : '<span class="no-svc">—</span>'}</td>
        <td class="wait-cell">${wait}</td>
        <td><span class="status-badge ${statusClass[entry.status] || ''}">${statusLabel[entry.status] || entry.status}</span></td>
      </tr>
    `;
  }).join('');
}

// ── UPDATE MY TICKET ────────────────────────────────
function updateMyTicket(data) {
  if (!myQueueId) return;
  const me = data.find(e => e.queue_id == myQueueId);
  if (!me) return;

  document.getElementById('ticket-number').textContent = '#' + me.position;
  document.getElementById('ticket-wait').textContent =
    me.status === 'serving'    ? "You're up now!" :
    me.estimated_wait > 0      ? me.estimated_wait + ' min' : "You're next!";

  updateTicketStatusBar(me.status);
}

function updateTicketStatusBar(status) {
  const bar = document.getElementById('ticket-status-bar');
  if (!bar) return;
  if (status === 'serving') {
    bar.className = 'ticket-status status-serving';
    bar.innerHTML = '<i class="fas fa-cut"></i> You\'re being served now!';
  } else if (status === 'completed') {
    bar.className = 'ticket-status status-done';
    bar.innerHTML = '<i class="fas fa-check-circle"></i> Service completed. Enjoy!';
  } else {
    bar.className = 'ticket-status';
    bar.innerHTML = '<i class="fas fa-hourglass-half"></i> Waiting...';
  }
}

// ── HELPERS ────────────────────────────────────────
function truncate(str, n) { return str.length > n ? str.slice(0, n) + '…' : str; }
function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── AUTO REFRESH ────────────────────────────────────
setInterval(loadQueue, 5000);