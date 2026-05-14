const menuItems   = document.querySelectorAll(".menu-item");
const contentArea = document.getElementById("content-area");

menuItems.forEach(item => {
  item.addEventListener("click", () => {
    if (item.classList.contains("logout")) return;
    menuItems.forEach(i => i.classList.remove("active"));
    item.classList.add("active");
    const page = item.getAttribute("data-page");

    if (page === "dashboard")    loadDashboard();
    if (page === "appointments") loadMyAppointments();
    if (page === "queue")        loadQueuePage();
    if (page === "payments")     loadStaffPayments();
    if (page === "services")     loadMyServices();
    if (page === "settings")     loadSettings();
  });
});

// ── HELPERS ──────────────────────────────────────
function esc(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ══════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════
function loadDashboard() {
  contentArea.innerHTML = `
    <h1>Dashboard</h1>
    <p>Here's your overview for today.</p>

    <div class="mgr-queue-stats" style="margin-bottom:28px;">
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon waiting-icon"><i class="fas fa-calendar-check"></i></div>
        <div><span id="dash-appt-count">—</span><p>Today's Appointments</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon serving-icon"><i class="fas fa-users"></i></div>
        <div><span id="dash-queue-count">—</span><p>Queue Active</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon done-icon"><i class="fas fa-check-circle"></i></div>
        <div><span id="dash-done-count">—</span><p>Completed Today</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon time-icon"><i class="fas fa-coins"></i></div>
        <div><span id="dash-pending-pay">—</span><p>Pending Payments</p></div>
      </div>
    </div>

    <!-- Today's Appointments -->
    <div class="mgr-section-header">
      <h2><i class="fas fa-calendar-check"></i> Today's Appointments</h2>
    </div>
    <div class="mgr-table-wrap" style="margin-bottom:28px;">
      <table class="mgr-queue-table">
        <thead><tr><th>Time</th><th>Customer</th><th>Services</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody id="dash-appt-tbody">
          <tr><td colspan="5" class="q-empty"><i class="fas fa-spinner fa-spin"></i></td></tr>
        </tbody>
      </table>
    </div>

    <!-- Queue -->
    <div class="mgr-section-header">
      <h2><i class="fas fa-users"></i> Current Queue</h2>
    </div>
    <div class="mgr-table-wrap">
      <table class="mgr-queue-table">
        <thead><tr><th>#</th><th>Customer</th><th>Service</th><th>Joined At</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody id="dash-queue-tbody">
          <tr><td colspan="6" class="q-empty"><i class="fas fa-spinner fa-spin"></i></td></tr>
        </tbody>
      </table>
    </div>
  `;
  fetchDashboardData();
}

function fetchDashboardData() {
  fetch('get_staff_data.php?type=dashboard')
    .then(r => r.json())
    .then(data => {
      document.getElementById('dash-appt-count').textContent  = data.appt_count;
      document.getElementById('dash-queue-count').textContent = data.queue_active;
      document.getElementById('dash-done-count').textContent  = data.done_today;
      document.getElementById('dash-pending-pay').textContent = data.pending_payments;
      renderApptTable(data.appointments, 'dash-appt-tbody');
      renderQueueTable(data.queue, 'dash-queue-tbody');
    });
}

// ══════════════════════════════════════════════════
// MY APPOINTMENTS
// ══════════════════════════════════════════════════
// ══════════════════════════════════════════════════
// MY APPOINTMENTS - FIXED VERSION
// ══════════════════════════════════════════════════
function loadMyAppointments() {
  contentArea.innerHTML = `
    <h1>My Appointments</h1>
    <p>Manage your scheduled appointments.</p>

    <!-- STATS -->
    <div class="mgr-queue-stats" style="margin-bottom:24px;">
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon waiting-icon"><i class="fas fa-hourglass-half"></i></div>
        <div><span id="staff-apt-pending">0</span><p>Pending</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon serving-icon"><i class="fas fa-calendar-check"></i></div>
        <div><span id="staff-apt-confirmed">0</span><p>Confirmed</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon done-icon"><i class="fas fa-check-circle"></i></div>
        <div><span id="staff-apt-completed">0</span><p>Completed</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon time-icon"><i class="fas fa-times-circle"></i></div>
        <div><span id="staff-apt-cancelled">0</span><p>Cancelled</p></div>
      </div>
    </div>

    <!-- FILTERS -->
    <div class="queue-filters" style="margin-bottom:16px;">
      <button class="filter-btn appt-filter active" data-filter="all">All</button>
      <button class="filter-btn appt-filter" data-filter="pending">Pending</button>
      <button class="filter-btn appt-filter" data-filter="confirmed">Confirmed</button>
      <button class="filter-btn appt-filter" data-filter="completed">Completed</button>
      <button class="filter-btn appt-filter" data-filter="cancelled">Cancelled</button>
    </div>

    <div class="mgr-table-wrap">
      <table class="mgr-queue-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Time</th>
            <th>Customer</th>
            <th>Services</th>
            <th>Total</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="appt-tbody">
          <tr><td colspan="7" class="q-empty"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>
        </tbody>
      </table>
    </div>
  `;

  let currentFilter = 'all';
  let allAppts = [];

  // Filter buttons
  document.querySelectorAll('.appt-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.appt-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderAppointmentsTable(allAppts, currentFilter);
    });
  });

  // Load appointments
  function loadAppointments() {
    fetch('get_staff_appointments.php')
      .then(r => r.json())
      .then(data => {
        if (data.error) {
          console.error(data.error);
          document.getElementById('appt-tbody').innerHTML = 
            '<tr><td colspan="7" class="q-empty">Error loading appointments</td></tr>';
          return;
        }
        allAppts = data;
        updateStats(data);
        renderAppointmentsTable(data, currentFilter);
      })
      .catch(error => {
        console.error('Error:', error);
        document.getElementById('appt-tbody').innerHTML = 
          '<tr><td colspan="7" class="q-empty">Error loading appointments</td></tr>';
      });
  }

  // Update statistics
  function updateStats(data) {
    document.getElementById('staff-apt-pending').textContent = data.filter(a => a.status === 'pending').length;
    document.getElementById('staff-apt-confirmed').textContent = data.filter(a => a.status === 'confirmed').length;
    document.getElementById('staff-apt-completed').textContent = data.filter(a => a.status === 'completed').length;
    document.getElementById('staff-apt-cancelled').textContent = data.filter(a => a.status === 'cancelled').length;
  }

  // Render table
  function renderAppointmentsTable(data, filter) {
    const tbody = document.getElementById('appt-tbody');
    let filtered = filter === 'all' ? data : data.filter(a => a.status === filter);

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="q-empty"><i class="fas fa-calendar-times"></i> No appointments found</td></tr>`;
      return;
    }

    const statusClass = {
      pending: 'badge-waiting',
      confirmed: 'badge-serving',
      completed: 'badge-done',
      cancelled: 'badge-cancelled'
    };
    
    const statusIcon = {
      pending: 'fas fa-hourglass-half',
      confirmed: 'fas fa-calendar-check',
      completed: 'fas fa-check',
      cancelled: 'fas fa-times'
    };

    tbody.innerHTML = filtered.map(a => {
      const dateStr = new Date(a.appointment_date + 'T00:00:00')
        .toLocaleDateString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' });
      const timeStr = new Date('1970-01-01T' + a.appointment_time)
        .toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });

      // Show different actions based on status
      let actions = '';
      if (a.status === 'pending') {
        actions = `
          <button class="act-btn act-serve staff-confirm-btn" data-id="${a.appointment_id}">
            <i class="fas fa-check"></i> Confirm
          </button>
        `;
      } else if (a.status === 'confirmed') {
        actions = `
          <button class="act-btn act-complete staff-complete-btn" data-id="${a.appointment_id}">
            <i class="fas fa-check-double"></i> Mark Complete
          </button>
        `;
      } else {
        actions = `<span class="act-done"><i class="fas fa-check-double"></i> Done</span>`;
      }

      return `
        <tr>
          <td class="wait-cell">${dateStr}</td>
          <td class="wait-cell">${timeStr}</td>
          <td><span class="customer-name">${esc(a.customer_name)}</span></td>
          <td><span class="apt-services">${esc(a.services)}</span></td>
          <td class="pay-amount">R${parseFloat(a.total_price || 0).toFixed(2)}</td>
          <td>
            <span class="status-badge ${statusClass[a.status] || ''}">
              <i class="${statusIcon[a.status] || ''}"></i>
              ${a.status.charAt(0).toUpperCase() + a.status.slice(1)}
            </span>
          </td>
          <td>${actions}</td>
        </tr>
      `;
    }).join('');

    // Attach event listeners
    document.querySelectorAll('.staff-confirm-btn').forEach(btn => {
      btn.addEventListener('click', () => updateAppointmentStatus(btn.dataset.id, 'confirmed', loadAppointments));
    });
    
    document.querySelectorAll('.staff-complete-btn').forEach(btn => {
      btn.addEventListener('click', () => updateAppointmentStatus(btn.dataset.id, 'completed', loadAppointments));
    });
  }

  // Update appointment status
  function updateAppointmentStatus(id, status, callback) {
    fetch('staff_update_appointment.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `appointment_id=${id}&status=${status}`
    })
    .then(r => r.json())
    .then(data => {
      if (data.success) {
        if (callback) callback();
        showNotification(data.message || 'Appointment updated successfully', 'success');
      } else {
        showNotification(data.message || 'Error updating appointment', 'error');
      }
    })
    .catch(error => {
      showNotification('Error: ' + error.message, 'error');
    });
  }

  // Helper function for notifications
  function showNotification(message, type) {
    // You can implement a toast notification here
    console.log(message, type);
    // Simple alert for now
    if (type === 'error') alert(message);
  }

  loadAppointments();
}

// ══════════════════════════════════════════════════
// QUEUE PAGE
// ══════════════════════════════════════════════════
// QUEUE PAGE - STAFF VIEWS ALL QUEUE
// ══════════════════════════════════════════════════
function loadQueuePage() {
  contentArea.innerHTML = `
    <h1>Queue Management</h1>
    <p>Monitor and manage all walk-in customers in the queue.</p>

    <!-- STATS ROW -->
    <div class="mgr-queue-stats">
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon waiting-icon"><i class="fas fa-hourglass-half"></i></div>
        <div>
          <span id="staff-queue-waiting">0</span>
          <p>Waiting</p>
        </div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon serving-icon"><i class="fas fa-cut"></i></div>
        <div>
          <span id="staff-queue-serving">0</span>
          <p>In Service</p>
        </div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon done-icon"><i class="fas fa-check-circle"></i></div>
        <div>
          <span id="staff-queue-done">0</span>
          <p>Completed Today</p>
        </div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon time-icon"><i class="fas fa-clock"></i></div>
        <div>
          <span id="staff-queue-wait">0 min</span>
          <p>Est. Total Wait</p>
        </div>
      </div>
    </div>

    <!-- ADD TO QUEUE FORM -->
    <div class="mgr-add-card">
      <div class="mgr-add-header">
        <i class="fas fa-user-plus"></i>
        <h2>Add Walk-in Customer</h2>
      </div>
      <div class="mgr-add-body">
        <div class="form-row">
          <div class="form-group">
            <label>Customer Name</label>
            <input type="text" id="staff-customer-name" placeholder="e.g. Thabo Nkosi">
          </div>
          <div class="form-group">
            <label>Service <span style="font-weight:400;text-transform:none;color:#bbb">(optional)</span></label>
            <select id="staff-service-select">
              <option value="">— No preference —</option>
            </select>
          </div>
          <div class="form-group" style="display:flex;align-items:flex-end;">
            <button class="btn-primary" id="staff-add-queue-btn" style="margin-bottom:0">
              <i class="fas fa-arrow-right"></i> Add to Queue
            </button>
          </div>
        </div>
        <p class="mgr-add-error" id="staff-add-error"></p>
      </div>
    </div>

    <!-- PIPELINE -->
    <div class="mgr-section-header">
      <h2><i class="fas fa-stream"></i> Live Pipeline</h2>
    </div>
    <div class="mgr-pipeline" id="staff-pipeline" style="margin-bottom:24px;"></div>

    <!-- QUEUE TABLE -->
    <div class="mgr-section-header" style="margin-top:24px;">
      <h2><i class="fas fa-list-ol"></i> Queue List</h2>
      <div class="queue-filters">
        <button class="filter-btn staff-queue-filter active" data-filter="active">Active</button>
        <button class="filter-btn staff-queue-filter" data-filter="all">All</button>
        <button class="filter-btn staff-queue-filter" data-filter="completed">Completed</button>
      </div>
    </div>

    <div class="mgr-table-wrap">
      <table class="mgr-queue-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Customer</th>
            <th>Service</th>
            <th>Est. Wait</th>
            <th>Joined At</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="staff-queue-tbody">
          <tr><td colspan="7" class="q-empty"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>
        </tbody>
      </table>
    </div>
  `;

  let staffQueueFilter = 'active';

  // Load services into dropdown
  fetch('get_services_list.php')
    .then(r => r.json())
    .then(services => {
      const sel = document.getElementById('staff-service-select');
      if (sel && services) {
        services.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.service_id;
          opt.textContent = `${s.service_name} (${s.duration} min)`;
          sel.appendChild(opt);
        });
      }
    })
    .catch(error => console.error('Error loading services:', error));

  // Add to Queue
  const addBtn = document.getElementById('staff-add-queue-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const name = document.getElementById('staff-customer-name').value.trim();
      const serviceId = document.getElementById('staff-service-select').value;
      const errorEl = document.getElementById('staff-add-error');

      if (!name) {
        errorEl.textContent = 'Please enter a customer name.';
        return;
      }
      errorEl.textContent = '';

      fetch('../queue/add_to_queue.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `customer_name=${encodeURIComponent(name)}&service_id=${serviceId}`
      })
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          document.getElementById('staff-customer-name').value = '';
          document.getElementById('staff-service-select').value = '';
          loadStaffQueue();
        } else {
          errorEl.textContent = data.message || 'Error adding to queue.';
        }
      })
      .catch(error => {
        errorEl.textContent = 'Error: ' + error.message;
      });
    });
  }

  // Filter buttons
  document.querySelectorAll('.staff-queue-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.staff-queue-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      staffQueueFilter = btn.dataset.filter;
      loadStaffQueue();
    });
  });

  // Load queue data
  function loadStaffQueue() {
    fetch(`../queue/get_queue.php?filter=${staffQueueFilter}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) {
          console.error(data.error);
          document.getElementById('staff-queue-tbody').innerHTML = 
            '<tr><td colspan="7" class="q-empty">Error loading queue</td></tr>';
          return;
        }
        renderStaffPipeline(data);
        renderStaffQueueTable(data);
        updateStaffQueueStats(data);
      })
      .catch(error => {
        console.error('Error:', error);
        document.getElementById('staff-queue-tbody').innerHTML = 
          '<tr><td colspan="7" class="q-empty">Error loading queue</td></tr>';
      });
  }

  // Render pipeline
  function renderStaffPipeline(data) {
    const pipe = document.getElementById('staff-pipeline');
    if (!pipe) return;
    
    const active = data.filter(e => e.status !== 'completed').slice(0, 7);
    if (active.length === 0) {
      pipe.innerHTML = '<p class="pipeline-empty"><i class="fas fa-door-open"></i> No one in queue right now</p>';
      return;
    }
    
    pipe.innerHTML = active.map((entry, i) => {
      const isServing = entry.status === 'serving';
      return `
        <div class="pipe-step ${isServing ? 'pipe-serving' : ''}">
          <div class="pipe-avatar">${isServing ? '<i class="fas fa-cut"></i>' : entry.position}</div>
          <p class="pipe-name">${escapeHtml(entry.customer_name).slice(0,10)}</p>
          ${isServing ? '<span class="pipe-now">NOW</span>' : ''}
        </div>
        ${i < active.length - 1 ? '<div class="pipe-arrow"><i class="fas fa-chevron-right"></i></div>' : ''}
      `;
    }).join('');
  }

  // Render table
  function renderStaffQueueTable(data) {
    const tbody = document.getElementById('staff-queue-tbody');
    if (!tbody) return;

    if (data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="q-empty"><i class="fas fa-coffee"></i> Queue is empty</td></tr>';
      return;
    }

    const statusClass = { waiting: 'badge-waiting', serving: 'badge-serving', completed: 'badge-done' };
    const statusLabel = {
      waiting: '<i class="fas fa-hourglass-half"></i> Waiting',
      serving: '<i class="fas fa-cut"></i> In Service',
      completed: '<i class="fas fa-check"></i> Done'
    };

    tbody.innerHTML = data.map(entry => {
      const wait = entry.estimated_wait > 0
        ? `~${entry.estimated_wait} min`
        : (entry.status === 'serving' ? '<span class="now-text">Now!</span>' : '—');

      const joined = new Date(entry.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      let actions = '';
      if (entry.status === 'waiting') {
        actions = `
          <button class="act-btn act-serve staff-serve-btn" data-id="${entry.queue_id}">
            <i class="fas fa-play"></i> Start
          </button>`;
      } else if (entry.status === 'serving') {
        actions = `
          <button class="act-btn act-complete staff-done-btn" data-id="${entry.queue_id}">
            <i class="fas fa-check"></i> Complete
          </button>`;
      } else {
        actions = `<span class="act-done"><i class="fas fa-check-double"></i> Done</span>`;
      }

      return `
        <tr class="${entry.status === 'serving' ? 'serving-row' : ''}">
          <td><span class="pos-badge">${entry.position}</span></td>
          <td><span class="customer-name">${escapeHtml(entry.customer_name)}</span></td>
          <td style="font-size:13px;color:var(--text-muted)">${entry.service_name ? escapeHtml(entry.service_name) : '<span class="no-svc">—</span>'}</td>
          <td class="wait-cell">${wait}</td>
          <td class="wait-cell">${joined}</td>
          <td><span class="status-badge ${statusClass[entry.status] || ''}">${statusLabel[entry.status] || entry.status}</span></td>
          <td>${actions}</td>
        </tr>
      `;
    }).join('');

    // Attach event listeners
    document.querySelectorAll('.staff-serve-btn').forEach(btn => {
      btn.addEventListener('click', () => staffQueueAction(btn.dataset.id, 'serve', loadStaffQueue));
    });
    document.querySelectorAll('.staff-done-btn').forEach(btn => {
      btn.addEventListener('click', () => staffQueueAction(btn.dataset.id, 'complete', loadStaffQueue));
    });
  }

  // Update statistics
  function updateStaffQueueStats(data) {
    const waiting = data.filter(e => e.status === 'waiting').length;
    const serving = data.filter(e => e.status === 'serving').length;
    const completed = data.filter(e => e.status === 'completed').length;
    
    document.getElementById('staff-queue-waiting').textContent = waiting;
    document.getElementById('staff-queue-serving').textContent = serving;
    document.getElementById('staff-queue-done').textContent = completed;
    
    // Calculate total estimated wait time
    const totalWait = data
      .filter(e => e.status === 'waiting')
      .reduce((sum, e) => sum + (parseInt(e.duration) || 20), 0);
    document.getElementById('staff-queue-wait').textContent = totalWait + ' min';
  }

  // Update queue status
  function staffQueueAction(queueId, action, callback) {
    fetch('../queue/update_queue_status.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `queue_id=${queueId}&action=${action}`
    })
    .then(r => r.json())
    .then(data => {
      if (data.success && callback) {
        callback();
      } else if (!data.success) {
        console.error('Error updating queue:', data.message);
      }
    })
    .catch(error => {
      console.error('Error:', error);
    });
  }

  function escapeHtml(str) {
    return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  // Load initially and set interval for real-time updates
  loadStaffQueue();
  if (window.staffQueueInterval) clearInterval(window.staffQueueInterval);
  window.staffQueueInterval = setInterval(loadStaffQueue, 5000);
}

function renderPipeline(data) {
  const pipe = document.getElementById('staff-pipeline');
  if (!pipe) return;
  const active = data.filter(e => e.status !== 'completed').slice(0, 7);
  if (active.length === 0) {
    pipe.innerHTML = '<p class="pipeline-empty"><i class="fas fa-door-open"></i> No one in queue right now</p>';
    return;
  }
  pipe.innerHTML = active.map((entry, i) => {
    const isServing = entry.status === 'serving';
    return `
      <div class="pipe-step ${isServing ? 'pipe-serving' : ''}">
        <div class="pipe-avatar">${isServing ? '<i class="fas fa-cut"></i>' : entry.position}</div>
        <p class="pipe-name">${esc(entry.customer_name).slice(0,10)}</p>
        ${isServing ? '<span class="pipe-now">NOW</span>' : ''}
      </div>
      ${i < active.length - 1 ? '<div class="pipe-arrow"><i class="fas fa-chevron-right"></i></div>' : ''}
    `;
  }).join('');
}

function renderQueueTable(data, tbodyId) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;

  if (!data || data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="q-empty"><i class="fas fa-coffee"></i> Queue is empty</td></tr>`;
    return;
  }

  const statusClass = { waiting:'badge-waiting', serving:'badge-serving', completed:'badge-done' };
  const statusLabel = {
    waiting:  '<i class="fas fa-hourglass-half"></i> Waiting',
    serving:  '<i class="fas fa-cut"></i> In Service',
    completed:'<i class="fas fa-check"></i> Done'
  };

  tbody.innerHTML = data.map(entry => {
    const joined  = new Date(entry.created_at).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
    const actions = entry.status === 'waiting' ? `
      <button class="act-btn act-serve staff-serve-btn" data-id="${entry.queue_id}">
        <i class="fas fa-play"></i> Start
      </button>` :
      entry.status === 'serving' ? `
      <button class="act-btn act-complete staff-done-btn" data-id="${entry.queue_id}">
        <i class="fas fa-check"></i> Done
      </button>` :
      `<span class="act-done"><i class="fas fa-check-double"></i></span>`;

    return `
      <tr class="${entry.status === 'serving' ? 'serving-row' : ''}">
        <td><span class="pos-badge">${entry.position}</span></td>
        <td><span class="customer-name">${esc(entry.customer_name)}</span></td>
        <td style="font-size:13px;color:var(--text-muted)">${entry.service_name ? esc(entry.service_name) : '<span class="no-svc">—</span>'}</td>
        <td class="wait-cell">${joined}</td>
        <td><span class="status-badge ${statusClass[entry.status] || ''}">${statusLabel[entry.status] || entry.status}</span></td>
        <td>${actions}</td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.staff-serve-btn').forEach(btn =>
    btn.addEventListener('click', () => staffQueueAction(btn.dataset.id, 'serve')));
  tbody.querySelectorAll('.staff-done-btn').forEach(btn =>
    btn.addEventListener('click', () => staffQueueAction(btn.dataset.id, 'complete')));
}

function staffQueueAction(queueId, action) {
  fetch('../queue/update_queue_status.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `queue_id=${queueId}&action=${action}`
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) {
      fetch('../queue/get_queue.php?filter=active')
        .then(r => r.json())
        .then(d => { renderPipeline(d); renderQueueTable(d, 'staff-queue-tbody'); });
    }
  });
}

// ══════════════════════════════════════════════════
// PAYMENTS
// ══════════════════════════════════════════════════
// ══════════════════════════════════════════════════
// PAYMENTS - STAFF (FULL VIEW LIKE MANAGER)
// ══════════════════════════════════════════════════
function loadStaffPayments() {
  contentArea.innerHTML = `
    <h1>Payments</h1>
    <p>Track and record payments for completed services.</p>

    <!-- DAILY SUMMARY CARDS -->
    <div class="mgr-queue-stats" style="margin-bottom:24px;">
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon serving-icon"><i class="fas fa-coins"></i></div>
        <div><span id="staff-pay-stat-total">R0.00</span><p>Today's Earnings</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon waiting-icon"><i class="fas fa-receipt"></i></div>
        <div><span id="staff-pay-stat-count">0</span><p>Transactions Today</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon done-icon"><i class="fas fa-money-bill-wave"></i></div>
        <div><span id="staff-pay-stat-cash">R0.00</span><p>Cash</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon time-icon"><i class="fas fa-credit-card"></i></div>
        <div><span id="staff-pay-stat-card">R0.00</span><p>Card / EFT</p></div>
      </div>
    </div>

    <!-- PENDING PAYMENTS SECTION -->
    <div class="mgr-section-header">
      <h2><i class="fas fa-clock"></i> Pending Payments</h2>
      <span class="services-count" id="staff-pay-pending-count">0 pending</span>
    </div>

    <div class="mgr-table-wrap" style="margin-bottom:28px;">
      <table class="mgr-queue-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Source</th>
            <th>Services</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="staff-pay-pending-tbody">
          <tr><td colspan="6" class="q-empty"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>
        </tbody>
      </table>
    </div>

    <!-- PAYMENT HISTORY SECTION -->
    <div class="mgr-section-header">
      <h2><i class="fas fa-check-circle"></i> Payment History</h2>
    </div>

    <div class="mgr-table-wrap">
      <table class="mgr-queue-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Source</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Paid At</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody id="staff-pay-history-tbody">
          <tr><td colspan="6" class="q-empty"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>
        </tbody>
      </table>
    </div>
  `;

  // ── LOAD DATA ──────────────────────────────────
  function loadStaffPaymentsData() {
    fetch('get_staff_payments.php')
      .then(r => r.json())
      .then(data => {
        renderStaffPaymentSummary(data.summary);
        renderStaffPendingPayments(data.pending);
        renderStaffPaymentHistory(data.paid);
      })
      .catch(error => {
        console.error('Error loading payments:', error);
      });
  }

  // ── SUMMARY ────────────────────────────────────
  function renderStaffPaymentSummary(s) {
    const totalEl = document.getElementById('staff-pay-stat-total');
    const countEl = document.getElementById('staff-pay-stat-count');
    const cashEl = document.getElementById('staff-pay-stat-cash');
    const cardEl = document.getElementById('staff-pay-stat-card');
    
    if (totalEl) totalEl.textContent = `R${parseFloat(s.total_earned || 0).toFixed(2)}`;
    if (countEl) countEl.textContent = s.total_transactions || 0;
    if (cashEl) cashEl.textContent = `R${parseFloat(s.cash_total || 0).toFixed(2)}`;
    if (cardEl) cardEl.textContent = `R${(parseFloat(s.card_total || 0) + parseFloat(s.eft_total || 0)).toFixed(2)}`;
  }

  // ── PENDING TABLE ──────────────────────────────
  function renderStaffPendingPayments(data) {
    const tbody = document.getElementById('staff-pay-pending-tbody');
    const countEl = document.getElementById('staff-pay-pending-count');
    
    if (!tbody) return;
    
    if (countEl) countEl.textContent = `${data.length} pending`;

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="q-empty"><i class="fas fa-check-circle"></i> All payments are settled</td></tr>`;
      return;
    }

    const srcBadge = type => type === 'appointment'
      ? `<span class="pay-source-badge pay-appt"><i class="fas fa-calendar-check"></i> Appointment</span>`
      : `<span class="pay-source-badge pay-queue"><i class="fas fa-users"></i> Walk-in</span>`;

    tbody.innerHTML = data.map(p => {
      const dateStr = p.service_date
        ? new Date(p.service_date + 'T00:00:00').toLocaleDateString('en-ZA', { day:'2-digit', month:'short', year:'numeric' })
        : '—';
      
      return `
        <tr>
          <td><span class="customer-name">${esc(p.customer_name)}</span></td>
          <td>${srcBadge(p.source_type)}</td>
          <td><span class="apt-services">${esc(p.services || '—')}</span></td>
          <td class="wait-cell">${dateStr}</td>
          <td class="pay-amount">R${parseFloat(p.amount).toFixed(2)}</td>
          <td>
            <button class="act-btn act-serve staff-pay-btn"
              data-type="${p.source_type}"
              data-id="${p.source_id}"
              data-name="${esc(p.customer_name)}"
              data-amount="${p.amount}">
              <i class="fas fa-credit-card"></i> Mark Paid
            </button>
          </td>
        </tr>
      `;
    }).join('');

    document.querySelectorAll('.staff-pay-btn').forEach(btn => {
      btn.addEventListener('click', () =>
        openStaffPaymentModal(btn.dataset.type, btn.dataset.id, btn.dataset.name, btn.dataset.amount));
    });
  }

  // ── HISTORY TABLE ──────────────────────────────
  function renderStaffPaymentHistory(data) {
    const tbody = document.getElementById('staff-pay-history-tbody');
    
    if (!tbody) return;

    if (!data || data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="q-empty"><i class="fas fa-history"></i> No payments recorded yet</td></tr>`;
      return;
    }

    const methodIcon = { Cash: 'fas fa-money-bill-wave', Card: 'fas fa-credit-card', EFT: 'fas fa-university' };
    const methodColor = { Cash: '#2d8c4e', Card: '#3a5fd9', EFT: '#c9974a' };

    tbody.innerHTML = data.map(p => {
      const paidAt = new Date(p.paid_at).toLocaleString('en-ZA', {
        day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'
      });
      const srcBadge = p.source_type === 'appointment'
        ? `<span class="pay-source-badge pay-appt"><i class="fas fa-calendar-check"></i> Appt</span>`
        : `<span class="pay-source-badge pay-queue"><i class="fas fa-users"></i> Walk-in</span>`;

      return `
        <tr>
          <td><span class="customer-name">${esc(p.customer_name)}</span></td>
          <td>${srcBadge}</td>
          <td class="pay-amount pay-paid">R${parseFloat(p.amount).toFixed(2)}</td>
          <td>
            <span style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:${methodColor[p.payment_method]}">
              <i class="${methodIcon[p.payment_method]}"></i>${p.payment_method}
            </span>
          </td>
          <td class="wait-cell">${paidAt}</td>
          <td class="wait-cell">${esc(p.notes || '—')}</td>
        </tr>
      `;
    }).join('');
  }

  // ── PAYMENT MODAL ──────────────────────────────
  function openStaffPaymentModal(sourceType, sourceId, customerName, amount) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box">
        <div class="modal-header">
          <h3><i class="fas fa-credit-card" style="color:var(--gold);margin-right:8px;"></i> Record Payment</h3>
          <button class="modal-close" id="close-staff-pay-modal"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body" style="gap:14px;">

          <div class="pay-modal-customer">
            <i class="fas fa-user-circle"></i>
            <div>
              <strong>${esc(customerName)}</strong>
              <span>${sourceType === 'appointment' ? 'Appointment' : 'Walk-in Queue'}</span>
            </div>
          </div>

          <div class="form-group">
            <label>Amount (R)</label>
            <input type="number" id="staff-pay-amount-input" value="${parseFloat(amount).toFixed(2)}" step="0.01" min="0">
          </div>

          <div class="form-group">
            <label>Payment Method</label>
            <div class="pay-method-grid">
              <label class="pay-method-chip active" data-method="Cash">
                <input type="radio" name="staff-pay-method" value="Cash" checked>
                <i class="fas fa-money-bill-wave"></i> Cash
              </label>
              <label class="pay-method-chip" data-method="Card">
                <input type="radio" name="staff-pay-method" value="Card">
                <i class="fas fa-credit-card"></i> Card
              </label>
              <label class="pay-method-chip" data-method="EFT">
                <input type="radio" name="staff-pay-method" value="EFT">
                <i class="fas fa-university"></i> EFT
              </label>
            </div>
          </div>

          <div class="form-group">
            <label>Notes <span style="font-weight:400;text-transform:none;color:#bbb">(optional)</span></label>
            <input type="text" id="staff-pay-notes-input" placeholder="e.g. Reference number, tip, etc.">
          </div>

          <p class="pay-modal-error" id="staff-pay-modal-error"></p>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" id="cancel-staff-pay">Cancel</button>
          <button class="btn-save" id="confirm-staff-pay">
            <i class="fas fa-check"></i> Confirm Payment
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    // Method chip toggle
    overlay.querySelectorAll('.pay-method-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        overlay.querySelectorAll('.pay-method-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        chip.querySelector('input').checked = true;
      });
    });

    const close = () => document.body.removeChild(overlay);
    document.getElementById('close-staff-pay-modal').addEventListener('click', close);
    document.getElementById('cancel-staff-pay').addEventListener('click', close);

    document.getElementById('confirm-staff-pay').addEventListener('click', () => {
      const finalAmount = parseFloat(document.getElementById('staff-pay-amount-input').value);
      const method = overlay.querySelector('input[name="staff-pay-method"]:checked')?.value;
      const notes = document.getElementById('staff-pay-notes-input').value.trim();
      const errorEl = document.getElementById('staff-pay-modal-error');

      if (!finalAmount || finalAmount <= 0) { 
        errorEl.textContent = 'Please enter a valid amount.'; 
        return; 
      }
      if (!method) { 
        errorEl.textContent = 'Please select a payment method.'; 
        return; 
      }
      errorEl.textContent = '';

      const confirmBtn = document.getElementById('confirm-staff-pay');
      confirmBtn.disabled = true;
      confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

      fetch('staff_record_payment.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `source_type=${sourceType}&source_id=${sourceId}&customer_name=${encodeURIComponent(customerName)}&amount=${finalAmount}&payment_method=${method}&notes=${encodeURIComponent(notes)}`
      })
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          close();
          loadStaffPaymentsData();
        } else {
          errorEl.textContent = data.message || 'Error recording payment.';
          confirmBtn.disabled = false;
          confirmBtn.innerHTML = '<i class="fas fa-check"></i> Confirm Payment';
        }
      })
      .catch(error => {
        errorEl.textContent = 'Error: ' + error.message;
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = '<i class="fas fa-check"></i> Confirm Payment';
      });
    });
  }

  // Helper for escaping HTML
  function esc(str) {
    return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  // Load data
  loadStaffPaymentsData();
}

function openStaffPayModal(sourceType, sourceId, customerName, amount) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal-box">
      <div class="modal-header">
        <h3><i class="fas fa-credit-card" style="color:var(--gold);margin-right:8px;"></i> Record Payment</h3>
        <button class="modal-close" id="close-staff-pay"><i class="fas fa-times"></i></button>
      </div>
      <div class="modal-body" style="gap:14px;">
        <div class="pay-modal-customer">
          <i class="fas fa-user-circle"></i>
          <div>
            <strong>${esc(customerName)}</strong>
            <span>${sourceType === 'appointment' ? 'Appointment' : 'Walk-in'}</span>
          </div>
        </div>
        <div class="form-group">
          <label>Amount (R)</label>
          <input type="number" id="staff-pay-amount" value="${parseFloat(amount).toFixed(2)}" step="0.01">
        </div>
        <div class="form-group">
          <label>Payment Method</label>
          <div class="pay-method-grid">
            <label class="pay-method-chip active" data-method="Cash">
              <input type="radio" name="staff-pay-method" value="Cash" checked>
              <i class="fas fa-money-bill-wave"></i> Cash
            </label>
            <label class="pay-method-chip" data-method="Card">
              <input type="radio" name="staff-pay-method" value="Card">
              <i class="fas fa-credit-card"></i> Card
            </label>
            <label class="pay-method-chip" data-method="EFT">
              <input type="radio" name="staff-pay-method" value="EFT">
              <i class="fas fa-university"></i> EFT
            </label>
          </div>
        </div>
        <p class="pay-modal-error" id="staff-pay-error"></p>
      </div>
      <div class="modal-footer">
        <button class="btn-cancel" id="cancel-staff-pay">Cancel</button>
        <button class="btn-save" id="confirm-staff-pay">
          <i class="fas fa-check"></i> Confirm Payment
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  overlay.querySelectorAll('.pay-method-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      overlay.querySelectorAll('.pay-method-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      chip.querySelector('input').checked = true;
    });
  });

  const close = () => document.body.removeChild(overlay);
  document.getElementById('close-staff-pay').addEventListener('click', close);
  document.getElementById('cancel-staff-pay').addEventListener('click', close);

  document.getElementById('confirm-staff-pay').addEventListener('click', () => {
    const finalAmount = parseFloat(document.getElementById('staff-pay-amount').value);
    const method      = overlay.querySelector('input[name="staff-pay-method"]:checked')?.value;
    const errorEl     = document.getElementById('staff-pay-error');

    if (!finalAmount || finalAmount <= 0) { errorEl.textContent = 'Enter a valid amount.'; return; }

    fetch('../manager_dashboard/record_payment.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `source_type=${sourceType}&source_id=${sourceId}&customer_name=${encodeURIComponent(customerName)}&amount=${finalAmount}&payment_method=${method}&notes=`
    })
    .then(r => r.json())
    .then(data => {
      if (data.success) { close(); loadStaffPayments(); }
      else { errorEl.textContent = data.message || 'Error.'; }
    });
  });
}

// ══════════════════════════════════════════════════
// MY SERVICES
// ══════════════════════════════════════════════════
function loadMyServices() {
  contentArea.innerHTML = `
    <h1>My Services</h1>
    <p>Services available at this salon.</p>
    <div id="staff-services-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px;margin-top:8px;">
      <p class="sch-hint"><i class="fas fa-spinner fa-spin"></i></p>
    </div>
  `;

  fetch('get_staff_data.php?type=services')
    .then(r => r.json())
    .then(data => {
      const grid = document.getElementById('staff-services-grid');
      if (!data || data.length === 0) {
        grid.innerHTML = '<p class="sch-hint">No services found.</p>';
        return;
      }
      grid.innerHTML = data.map(s => `
        <div class="service-card">
          <img src="${esc(s.image)}" alt="${esc(s.service_name)}" style="width:100%;height:140px;object-fit:cover;">
          <div class="service-card-body">
            <h3>${esc(s.service_name)}</h3>
            <p class="desc">${esc(s.description || 'No description')}</p>
            <div class="service-card-footer">
              <span class="service-price">R${parseFloat(s.price).toFixed(2)}</span>
              <span class="service-duration"><i class="fas fa-clock"></i> ${s.duration} min</span>
            </div>
          </div>
        </div>
      `).join('');
    });
}

// ══════════════════════════════════════════════════
// SETTINGS
// ══════════════════════════════════════════════════
function loadSettings() {
  contentArea.innerHTML = `
    <h1>Settings</h1>
    <p>Update your account password.</p>

    <div class="service-form-card" style="max-width:420px;">
      <h2>Change Password</h2>
      <div class="form-group">
        <label>Current Password</label>
        <input type="password" id="set-current-pw" placeholder="Enter current password">
      </div>
      <div class="form-group">
        <label>New Password</label>
        <input type="password" id="set-new-pw" placeholder="Minimum 6 characters">
      </div>
      <div class="form-group">
        <label>Confirm New Password</label>
        <input type="password" id="set-confirm-pw" placeholder="Repeat new password">
      </div>
      <p class="mgr-add-error" id="set-pw-error"></p>
      <p style="color:#2d8c4e;font-size:13px;min-height:16px;" id="set-pw-success"></p>
      <button class="btn-primary" id="set-pw-btn">
        <i class="fas fa-key"></i> Update Password
      </button>
    </div>
  `;

  document.getElementById('set-pw-btn').addEventListener('click', () => {
    const current  = document.getElementById('set-current-pw').value;
    const newPw    = document.getElementById('set-new-pw').value;
    const confirm  = document.getElementById('set-confirm-pw').value;
    const errorEl  = document.getElementById('set-pw-error');
    const successEl= document.getElementById('set-pw-success');

    errorEl.textContent   = '';
    successEl.textContent = '';

    if (!current || !newPw || !confirm)    { errorEl.textContent = 'All fields required.'; return; }
    if (newPw.length < 6)                  { errorEl.textContent = 'Password must be at least 6 characters.'; return; }
    if (newPw !== confirm)                 { errorEl.textContent = 'Passwords do not match.'; return; }

    fetch('staff_change_password.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `current=${encodeURIComponent(current)}&new_password=${encodeURIComponent(newPw)}`
    })
    .then(r => r.json())
    .then(data => {
      if (data.success) {
        successEl.textContent = '✔ Password updated successfully.';
        document.getElementById('set-current-pw').value = '';
        document.getElementById('set-new-pw').value     = '';
        document.getElementById('set-confirm-pw').value = '';
      } else {
        errorEl.textContent = data.message || 'Error updating password.';
      }
    });
  });
}

// Render appointments table (shared)
function renderApptTable(data, tbodyId) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;

  if (!data || data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="q-empty"><i class="fas fa-calendar-times"></i> No appointments today</td></tr>`;
    return;
  }

  const statusClass = { pending:'badge-waiting', confirmed:'badge-serving', completed:'badge-done', cancelled:'badge-cancelled' };

  tbody.innerHTML = data.map(a => {
    const timeStr = new Date('1970-01-01T' + a.appointment_time)
      .toLocaleTimeString('en-ZA', { hour:'2-digit', minute:'2-digit' });
    return `
      <tr>
        <td class="wait-cell">${timeStr}</td>
        <td><span class="customer-name">${esc(a.customer_name)}</span></td>
        <td><span class="apt-services">${esc(a.services)}</span></td>
        <td><span class="status-badge ${statusClass[a.status] || ''}">${a.status}</span></td>
        <td>
          ${a.status === 'confirmed' ? `<button class="act-btn act-complete dash-done-btn" data-id="${a.appointment_id}"><i class="fas fa-check"></i> Done</button>` : '—'}
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.dash-done-btn').forEach(btn =>
    btn.addEventListener('click', () => staffUpdateAppt(btn.dataset.id, 'completed', fetchDashboardData)));
}

// ── INITIAL LOAD ─────────────────────────────────
loadDashboard();