const menuItems = document.querySelectorAll(".menu-item");
const contentArea = document.getElementById("content-area");

menuItems.forEach(item => {
  item.addEventListener("click", () => {

    if (item.classList.contains("logout")) return;

    menuItems.forEach(i => i.classList.remove("active"));
    item.classList.add("active");

    const page = item.getAttribute("data-page");

    // DASHBOARD
   if (page === "dashboard") {
  const today = new Date().toISOString().split('T')[0];

  contentArea.innerHTML = `
    <h1>Dashboard</h1>
    <p>Daily overview of salon operations, income, and activity.</p>

    <!-- DATE PICKER -->
    <div class="rpt-date-bar">
      <div class="rpt-date-wrap">
        <i class="fas fa-calendar-alt"></i>
        <input type="date" id="rpt-date" value="${today}" max="${today}">
      </div>
      <button class="btn-primary" id="rpt-load-btn" style="width:auto;padding:10px 22px;">
        <i class="fas fa-search"></i> Load Report
      </button>
    </div>

    <!-- SUMMARY CARDS -->
    <div class="mgr-queue-stats rpt-stats">
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon serving-icon"><i class="fas fa-users"></i></div>
        <div><span id="rpt-total-served">—</span><p>Customers Served</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon done-icon"><i class="fas fa-coins"></i></div>
        <div><span id="rpt-total-income">—</span><p>Total Income</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon waiting-icon"><i class="fas fa-calendar-check"></i></div>
        <div><span id="rpt-appt-count">—</span><p>Appointments</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon time-icon"><i class="fas fa-users-cog"></i></div>
        <div><span id="rpt-queue-active">—</span><p>Active in Queue</p></div>
      </div>
    </div>

    <!-- INCOME BREAKDOWN -->
    <div class="rpt-income-row">
      <div class="rpt-income-card">
        <div class="rpt-income-icon cash-icon"><i class="fas fa-money-bill-wave"></i></div>
        <div>
          <span id="rpt-cash">R0.00</span>
          <p>Cash</p>
        </div>
      </div>
      <div class="rpt-income-card">
        <div class="rpt-income-icon card-icon"><i class="fas fa-credit-card"></i></div>
        <div>
          <span id="rpt-card">R0.00</span>
          <p>Card</p>
        </div>
      </div>
      <div class="rpt-income-card">
        <div class="rpt-income-icon eft-icon"><i class="fas fa-university"></i></div>
        <div>
          <span id="rpt-eft">R0.00</span>
          <p>EFT</p>
        </div>
      </div>
      <div class="rpt-income-card">
        <div class="rpt-income-icon tx-icon"><i class="fas fa-receipt"></i></div>
        <div>
          <span id="rpt-tx">0</span>
          <p>Transactions</p>
        </div>
      </div>
    </div>

    <!-- TWO COLUMN LAYOUT -->
    <div class="rpt-two-col">

      <!-- LEFT: APPOINTMENTS -->


      <!-- RIGHT: TOP SERVICES -->
      <div>
        <div class="mgr-section-header">
          <h2><i class="fas fa-star"></i> Top Services (30 days)</h2>
        </div>
        <div id="rpt-top-services">
          <p class="sch-hint">Loading...</p>
        </div>
      </div>

    </div>

   
  `;

  // ── LOAD ────────────────────────────────────────
  function loadReport(date) {
    const btn = document.getElementById('rpt-load-btn');
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...'; }

    fetch(`get_reports.php?date=${date}`)
      .then(r => r.json())
      .then(data => {
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-search"></i> Load Report'; }
        renderSummary(data.summary);
        renderAppointments(data.appointments);
        renderLiveQueue(data.live_queue);
        renderPayments(data.payments);
        renderTopServices(data.top_services);
      });
  }

  // ── SUMMARY ─────────────────────────────────────
  function renderSummary(s) {
    document.getElementById('rpt-total-served').textContent = s.total_served;
    document.getElementById('rpt-total-income').textContent = `R${parseFloat(s.total_income).toFixed(2)}`;
    document.getElementById('rpt-appt-count').textContent   = s.appt_served;
    document.getElementById('rpt-queue-active').textContent = s.queue_active;
    document.getElementById('rpt-cash').textContent = `R${parseFloat(s.cash).toFixed(2)}`;
    document.getElementById('rpt-card').textContent = `R${parseFloat(s.card).toFixed(2)}`;
    document.getElementById('rpt-eft').textContent  = `R${parseFloat(s.eft).toFixed(2)}`;
    document.getElementById('rpt-tx').textContent   = s.tx_count;
  }




  
  
  }

    // STAFF MANAGEMENT
    // STAFF MANAGEMENT
if (page === "staff") {
  contentArea.innerHTML = `
    <h1>Staff Management</h1>
    <p>Add and manage your salon team members.</p>

    <div class="services-layout">

      <!-- LEFT: FORM -->
      <div class="service-form-card">
        <h2>Add New Staff</h2>

        <div class="form-group">
          <label>Full Name</label>
          <input type="text" id="staff-name" placeholder="e.g. Thabo Nkosi">
        </div>

        <div class="form-group">
          <label>Email Address</label>
          <input type="email" id="staff-email" placeholder="email@example.com">
        </div>

        <div class="form-group">
          <label>Phone Number</label>
          <input type="text" id="staff-phone" placeholder="+27 000 000 000">
        </div>

        <div class="form-group">
          <label>Role</label>
          <select id="staff-role">
            <option value="">-- Select Role --</option>
            <option value="Barber">Barber</option>
            <option value="Stylist">Stylist</option>
            <option value="Nail Technician">Nail Technician</option>
            <option value="Receptionist">Receptionist</option>
            <option value="Manager">Manager</option>
          </select>
        </div>

        <div class="upload-area" id="staff-upload-widget">
          <i class="fas fa-camera"></i>
          <p>Click to upload profile photo</p>
        </div>
        <p id="staff-image-status">No image selected</p>

        <button class="btn-primary" id="save-staff">
          <i class="fas fa-user-plus"></i> Add Staff Member
        </button>
      </div>

      <!-- RIGHT: GRID -->
      <div>
        <div class="services-grid-header">
          <h2>Team Members</h2>
          <span class="services-count" id="staff-count">0 members</span>
        </div>
        <div id="staff_list"></div>
      </div>

    </div>
  `;

  let staffImageUrl = "";

  // CLOUDINARY
  const staffWidget = cloudinary.createUploadWidget({
    cloudName: "dobvdaezl",
    uploadPreset: "ml_default"
  }, (error, result) => {
    if (!error && result && result.event === "success") {
      staffImageUrl = result.info.secure_url;
      const status = document.getElementById("staff-image-status");
      status.innerText = "✔ Photo uploaded";
      status.classList.add("uploaded");
      document.querySelector("#staff-upload-widget p").innerText = "Photo ready";
    }
  });

  document.getElementById("staff-upload-widget").addEventListener("click", () => staffWidget.open());

  // ADD STAFF
  document.getElementById("save-staff").addEventListener("click", () => {
    const name  = document.getElementById("staff-name").value.trim();
    const email = document.getElementById("staff-email").value.trim();
    const phone = document.getElementById("staff-phone").value.trim();
    const role  = document.getElementById("staff-role").value;

    if (!name || !email || !phone || !role || !staffImageUrl) {
      alert("Please fill all fields and upload a photo.");
      return;
    }

    const btn = document.getElementById("save-staff");
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating...';

    fetch("add_staff.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `name=${encodeURIComponent(name)}&email=${encodeURIComponent(email)}&phone=${encodeURIComponent(phone)}&role=${encodeURIComponent(role)}&image=${encodeURIComponent(staffImageUrl)}`
    })
    .then(res => res.json())
    .then(data => {
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-user-plus"></i> Add Staff Member';

      if (data.success) {
        // Reset form
        document.getElementById("staff-name").value = "";
        document.getElementById("staff-email").value = "";
        document.getElementById("staff-phone").value = "";
        document.getElementById("staff-role").value = "";
        document.getElementById("staff-image-status").innerText = "No image selected";
        document.getElementById("staff-image-status").classList.remove("uploaded");
        document.querySelector("#staff-upload-widget p").innerText = "Click to upload profile photo";
        staffImageUrl = "";

        // Show password modal
        showPasswordModal(data.name, data.email, data.password);
        loadStaff();
      } else {
        alert("Error: " + (data.message || "Could not create staff member."));
      }
    });
  });

  // PASSWORD REVEAL MODAL
  function showPasswordModal(name, email, password) {
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML = `
      <div class="modal-box">
        <div class="modal-header">
          <h3><i class="fas fa-key" style="color:var(--gold);margin-right:8px;"></i> Staff Account Created</h3>
          <button class="modal-close" id="close-pw-modal"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body" style="gap:12px;">
          <div class="pw-success-banner">
            <i class="fas fa-check-circle"></i>
            <span><strong>${name}</strong> has been added to the team.</span>
          </div>
          <p style="font-size:13px;color:var(--text-muted);">
            Share these login credentials with the staff member. The password <strong>cannot be retrieved again</strong> — make sure to copy it now.
          </p>
          <div class="form-group">
            <label>Email</label>
            <div class="pw-copy-row">
              <input type="text" value="${email}" readonly id="pw-email-field">
              <button class="pw-copy-btn" onclick="copyField('pw-email-field', this)">
                <i class="fas fa-copy"></i>
              </button>
            </div>
          </div>
          <div class="form-group">
            <label>Temporary Password</label>
            <div class="pw-copy-row">
              <input type="text" value="${password}" readonly id="pw-pass-field" class="pw-field">
              <button class="pw-copy-btn" onclick="copyField('pw-pass-field', this)">
                <i class="fas fa-copy"></i>
              </button>
            </div>
          </div>
          <p class="pw-warning">
            <i class="fas fa-exclamation-triangle"></i>
            The staff member should change their password after first login.
          </p>
        </div>
        <div class="modal-footer">
          <button class="btn-primary" id="close-pw-done">
            <i class="fas fa-check"></i> Done, I've Copied It
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const close = () => document.body.removeChild(overlay);
    document.getElementById("close-pw-modal").addEventListener("click", close);
    document.getElementById("close-pw-done").addEventListener("click", close);
    // Prevent accidental dismissal — don't close on overlay click for this modal
  }

  window.copyField = function(fieldId, btn) {
    const field = document.getElementById(fieldId);
    navigator.clipboard.writeText(field.value).then(() => {
      btn.innerHTML = '<i class="fas fa-check"></i>';
      btn.style.color = '#2d8c4e';
      setTimeout(() => {
        btn.innerHTML = '<i class="fas fa-copy"></i>';
        btn.style.color = '';
      }, 2000);
    });
  };

  // EDIT MODAL
  function openEditStaffModal(member) {
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML = `
      <div class="modal-box">
        <div class="modal-header">
          <h3>Edit Staff Member</h3>
          <button class="modal-close" id="close-staff-modal"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" id="edit-staff-name" value="${member.name}">
          </div>
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" id="edit-staff-email" value="${member.email}">
          </div>
          <div class="form-group">
            <label>Phone Number</label>
            <input type="text" id="edit-staff-phone" value="${member.phone}">
          </div>
          <div class="form-group">
            <label>Role</label>
            <select id="edit-staff-role">
              <option value="Barber"          ${member.role === "Barber"           ? "selected" : ""}>Barber</option>
              <option value="Stylist"         ${member.role === "Stylist"          ? "selected" : ""}>Stylist</option>
              <option value="Nail Technician" ${member.role === "Nail Technician"  ? "selected" : ""}>Nail Technician</option>
              <option value="Receptionist"    ${member.role === "Receptionist"     ? "selected" : ""}>Receptionist</option>
              <option value="Manager"         ${member.role === "Manager"          ? "selected" : ""}>Manager</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" id="cancel-staff-edit">Cancel</button>
          <button class="btn-save" id="confirm-staff-edit">
            <i class="fas fa-check"></i> Save Changes
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const close = () => document.body.removeChild(overlay);
    document.getElementById("close-staff-modal").addEventListener("click", close);
    document.getElementById("cancel-staff-edit").addEventListener("click", close);
    overlay.addEventListener("click", e => { if (e.target === overlay) close(); });

    document.getElementById("confirm-staff-edit").addEventListener("click", () => {
      const updatedName  = document.getElementById("edit-staff-name").value.trim();
      const updatedEmail = document.getElementById("edit-staff-email").value.trim();
      const updatedPhone = document.getElementById("edit-staff-phone").value.trim();
      const updatedRole  = document.getElementById("edit-staff-role").value;

      if (!updatedName || !updatedEmail || !updatedPhone || !updatedRole) {
        alert("Please fill all fields.");
        return;
      }

      fetch("edit_staff.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `id=${member.staff_id}&name=${encodeURIComponent(updatedName)}&email=${encodeURIComponent(updatedEmail)}&phone=${encodeURIComponent(updatedPhone)}&role=${encodeURIComponent(updatedRole)}`
      })
      .then(res => res.text())
      .then(data => {
        if (data.trim() === "success") {
          close();
          loadStaff();
        } else {
          alert("Error: " + data);
        }
      });
    });
  }

  // DELETE MODAL
  function openDeleteStaffModal(member) {
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML = `
      <div class="modal-box">
        <div class="delete-modal-body">
          <div class="warning-icon"><i class="fas fa-user-minus"></i></div>
          <h3 style="font-family:'Cormorant Garamond',serif;font-size:20px;margin-bottom:8px;color:var(--text-dark)">Remove Staff Member?</h3>
          <p>You are about to remove <strong>${member.name}</strong> from the team. This cannot be undone.</p>
        </div>
        <div class="delete-modal-footer">
          <button class="btn-cancel" id="cancel-staff-delete">Cancel</button>
          <button class="btn-confirm-delete" id="confirm-staff-delete">
            <i class="fas fa-user-minus"></i> Remove
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const close = () => document.body.removeChild(overlay);
    document.getElementById("cancel-staff-delete").addEventListener("click", close);
    overlay.addEventListener("click", e => { if (e.target === overlay) close(); });

    document.getElementById("confirm-staff-delete").addEventListener("click", () => {
      fetch("delete_staff.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `id=${member.staff_id}`
      })
      .then(res => res.text())
      .then(data => {
        if (data.trim() === "success") {
          close();
          loadStaff();
        } else {
          alert("Error: " + data);
        }
      });
    });
  }

  // LOAD STAFF
  function loadStaff() {
    fetch("get_staff.php")
      .then(res => res.json())
      .then(data => {
        const countEl = document.getElementById("staff-count");
        if (countEl) countEl.textContent = `${data.length} member${data.length !== 1 ? "s" : ""}`;

        if (data.length === 0) {
          document.getElementById("staff_list").innerHTML = `
            <div class="empty-state">
              <i class="fas fa-users"></i>
              <p>No staff members yet. Add your first team member!</p>
            </div>`;
          return;
        }

        document.getElementById("staff_list").innerHTML = data.map(m => `
          <div class="staff-card">
            <div class="staff-card-img">
              <img src="${m.image}" alt="${m.name}">
            </div>
            <div class="staff-card-body">
              <div class="staff-role-badge">${m.role}</div>
              <h3>${m.name}</h3>
              <p class="staff-contact"><i class="fas fa-envelope"></i> ${m.email}</p>
              <p class="staff-contact"><i class="fas fa-phone"></i> ${m.phone}</p>
            </div>
            <div class="service-card-actions">
              <button class="btn-edit" data-id="${m.staff_id}">
                <i class="fas fa-pen"></i> Edit
              </button>
              <button class="btn-delete" data-id="${m.staff_id}">
                <i class="fas fa-user-minus"></i> Remove
              </button>
            </div>
          </div>
        `).join("");

        document.querySelectorAll("#staff_list .btn-edit").forEach(btn => {
          const member = data.find(m => m.staff_id == btn.dataset.id);
          btn.addEventListener("click", () => openEditStaffModal(member));
        });

        document.querySelectorAll("#staff_list .btn-delete").forEach(btn => {
          const member = data.find(m => m.staff_id == btn.dataset.id);
          btn.addEventListener("click", () => openDeleteStaffModal(member));
        });
      });
  }

  loadStaff();
}

    // SERVICES
// SERVICES - COMPLETELY FIXED VERSION
if (page === "services") {
  contentArea.innerHTML = `
    <h1>Services</h1>
    <p>Add and manage the services your salon offers.</p>

    <div class="services-layout">

      <!-- LEFT: FORM -->
      <div class="service-form-card">
        <h2>Add New Service</h2>

        <div class="form-group">
          <label>Service Name</label>
          <input type="text" id="name" placeholder="e.g. Hair Colour">
        </div>

        <div class="form-group">
          <label>Description</label>
          <textarea id="description" placeholder="Briefly describe this service..."></textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Price (R)</label>
            <input type="number" id="price" placeholder="0.00" step="0.01">
          </div>
          <div class="form-group">
            <label>Duration (min)</label>
            <input type="number" id="duration" placeholder="60">
          </div>
        </div>

        <div class="upload-area" id="upload_widget">
          <i class="fas fa-cloud-upload-alt"></i>
          <p>Click to upload service image</p>
        </div>
        <p id="image_status">No image selected</p>

        <button class="btn-primary" id="save_service">
          <i class="fas fa-plus"></i> Add Service
        </button>
      </div>

      <!-- RIGHT: GRID -->
      <div>
        <div class="services-grid-header">
          <h2>All Services</h2>
          <span class="services-count" id="services-count">0 services</span>
        </div>
        <div id="services_list"></div>
      </div>

    </div>
  `;

  let imageUrl = "";

  // ── CLOUDINARY WIDGET ──────────────────────────
  const widget = cloudinary.createUploadWidget({
    cloudName: "dobvdaezl",
    uploadPreset: "ml_default"
  }, (error, result) => {
    if (!error && result && result.event === "success") {
      imageUrl = result.info.secure_url;
      const status = document.getElementById("image_status");
      status.innerText = "✔ Image uploaded";
      status.classList.add("uploaded");
      document.querySelector(".upload-area p").innerText = "Image ready";
    }
  });

  document.getElementById("upload_widget").addEventListener("click", () => widget.open());

  // ── ADD SERVICE ────────────────────────────────
  document.getElementById("save_service").addEventListener("click", () => {
    const name = document.getElementById("name").value.trim();
    const description = document.getElementById("description").value.trim();
    const price = document.getElementById("price").value;
    const duration = document.getElementById("duration").value;

    if (!name || !price || !duration || !imageUrl) {
      alert("Please fill all fields and upload an image.");
      return;
    }

    const btn = document.getElementById("save_service");
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';

    fetch("add_service.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `service_name=${encodeURIComponent(name)}&description=${encodeURIComponent(description)}&price=${price}&duration=${duration}&image=${encodeURIComponent(imageUrl)}`
    })
    .then(res => res.text())
    .then(data => {
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-plus"></i> Add Service';
      
      if (data.trim() === "success") {
        document.getElementById("name").value = "";
        document.getElementById("description").value = "";
        document.getElementById("price").value = "";
        document.getElementById("duration").value = "";
        document.getElementById("image_status").innerText = "No image selected";
        document.getElementById("image_status").classList.remove("uploaded");
        document.querySelector(".upload-area p").innerText = "Click to upload service image";
        imageUrl = "";
        loadServices();
        alert("Service added successfully!");
      } else {
        alert("Error adding service: " + data);
      }
    })
    .catch(error => {
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-plus"></i> Add Service';
      alert("Error: " + error.message);
    });
  });

  // ── EDIT MODAL ─────────────────────────────────
  window.openEditModal = function(service) {
    console.log("Opening edit modal for service:", service);
    
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML = `
      <div class="modal-box">
        <div class="modal-header">
          <h3>Edit Service</h3>
          <button class="modal-close" id="close-modal"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Service Name</label>
            <input type="text" id="edit-name" value="${escapeHtml(service.service_name)}">
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea id="edit-description">${escapeHtml(service.description || "")}</textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Price (R)</label>
              <input type="number" id="edit-price" value="${service.price}" step="0.01">
            </div>
            <div class="form-group">
              <label>Duration (min)</label>
              <input type="number" id="edit-duration" value="${service.duration}">
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" id="cancel-edit">Cancel</button>
          <button class="btn-save" id="confirm-edit">
            <i class="fas fa-check"></i> Save Changes
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const close = () => document.body.removeChild(overlay);
    document.getElementById("close-modal").addEventListener("click", close);
    document.getElementById("cancel-edit").addEventListener("click", close);
    overlay.addEventListener("click", e => { if (e.target === overlay) close(); });

    document.getElementById("confirm-edit").addEventListener("click", () => {
      const updatedName = document.getElementById("edit-name").value.trim();
      const updatedDesc = document.getElementById("edit-description").value.trim();
      const updatedPrice = document.getElementById("edit-price").value;
      const updatedDuration = document.getElementById("edit-duration").value;

      if (!updatedName || !updatedPrice || !updatedDuration) {
        alert("Please fill all fields.");
        return;
      }

      const confirmBtn = document.getElementById("confirm-edit");
      confirmBtn.disabled = true;
      confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

      // Use service_id from the service object
      const serviceId = service.service_id || service.id;
      
      fetch("edit_service.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `service_id=${serviceId}&service_name=${encodeURIComponent(updatedName)}&description=${encodeURIComponent(updatedDesc)}&price=${updatedPrice}&duration=${updatedDuration}`
      })
      .then(res => res.text())
      .then(data => {
        console.log("Edit response:", data);
        if (data.trim() === "success") {
          close();
          loadServices();
          alert("Service updated successfully!");
        } else {
          alert("Error updating service: " + data);
        }
      })
      .catch(error => {
        alert("Error: " + error.message);
      })
      .finally(() => {
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = '<i class="fas fa-check"></i> Save Changes';
      });
    });
  };

  // ── DELETE MODAL ───────────────────────────────
  window.openDeleteModal = function(service) {
    console.log("Opening delete modal for service:", service);
    
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML = `
      <div class="modal-box">
        <div class="delete-modal-body">
          <div class="warning-icon"><i class="fas fa-trash-alt"></i></div>
          <h3 style="font-family:'Cormorant Garamond',serif; font-size:20px; margin-bottom:8px; color:var(--text-dark)">Delete Service?</h3>
          <p>You are about to delete <strong>${escapeHtml(service.service_name)}</strong>. This action cannot be undone.</p>
        </div>
        <div class="delete-modal-footer">
          <button class="btn-cancel" id="cancel-delete">Cancel</button>
          <button class="btn-confirm-delete" id="confirm-delete">
            <i class="fas fa-trash-alt"></i> Delete
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const close = () => document.body.removeChild(overlay);
    document.getElementById("cancel-delete").addEventListener("click", close);
    overlay.addEventListener("click", e => { if (e.target === overlay) close(); });

    document.getElementById("confirm-delete").addEventListener("click", () => {
      const deleteBtn = document.getElementById("confirm-delete");
      deleteBtn.disabled = true;
      deleteBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deleting...';

      // Use service_id from the service object
      const serviceId = service.service_id || service.id;
      
      fetch("delete_service.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `service_id=${serviceId}`
      })
      .then(res => res.text())
      .then(data => {
        console.log("Delete response:", data);
        if (data.trim() === "success") {
          close();
          loadServices();
          alert("Service deleted successfully!");
        } else {
          alert("Error deleting service: " + data);
        }
      })
      .catch(error => {
        alert("Error: " + error.message);
      })
      .finally(() => {
        deleteBtn.disabled = false;
        deleteBtn.innerHTML = '<i class="fas fa-trash-alt"></i> Delete';
      });
    });
  };

  // Helper function to escape HTML
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ── LOAD & RENDER SERVICES ─────────────────────
  function loadServices() {
    console.log("Loading services...");
    
    fetch("get_services.php")
      .then(res => res.json())
      .then(data => {
        console.log("Services loaded:", data);
        
        const countEl = document.getElementById("services-count");
        if (countEl) countEl.textContent = `${data.length} service${data.length !== 1 ? "s" : ""}`;

        if (data.length === 0) {
          document.getElementById("services_list").innerHTML = `
            <div class="empty-state">
              <i class="fas fa-scissors"></i>
              <p>No services yet. Add your first one!</p>
            </div>`;
          return;
        }

        document.getElementById("services_list").innerHTML = data.map(s => `
          <div class="service-card">
            <img src="${s.image}" alt="${escapeHtml(s.service_name)}">
            <div class="service-card-body">
              <h3>${escapeHtml(s.service_name)}</h3>
              <p class="desc">${escapeHtml(s.description || "No description")}</p>
              <div class="service-card-footer">
                <span class="service-price">R${parseFloat(s.price).toFixed(2)}</span>
                <span class="service-duration"><i class="fas fa-clock"></i> ${s.duration} min</span>
              </div>
            </div>
            <div class="service-card-actions">
              <button class="btn-edit" data-id='${JSON.stringify(s).replace(/'/g, "&#39;")}'>
                <i class="fas fa-pen"></i> Edit
              </button>
              <button class="btn-delete" data-id='${JSON.stringify(s).replace(/'/g, "&#39;")}'>
                <i class="fas fa-trash-alt"></i> Delete
              </button>
            </div>
          </div>
        `).join("");

        // Attach event listeners to edit buttons
        document.querySelectorAll("#services_list .btn-edit").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            try {
              const serviceData = btn.getAttribute("data-id");
              const service = JSON.parse(serviceData);
              console.log("Edit clicked for service:", service);
              window.openEditModal(service);
            } catch (err) {
              console.error("Error parsing service data:", err);
              alert("Error loading service data");
            }
          });
        });

        // Attach event listeners to delete buttons
        document.querySelectorAll("#services_list .btn-delete").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            try {
              const serviceData = btn.getAttribute("data-id");
              const service = JSON.parse(serviceData);
              console.log("Delete clicked for service:", service);
              window.openDeleteModal(service);
            } catch (err) {
              console.error("Error parsing service data:", err);
              alert("Error loading service data");
            }
          });
        });
      })
      .catch(error => {
        console.error("Error loading services:", error);
        document.getElementById("services_list").innerHTML = `
          <div class="empty-state">
            <i class="fas fa-exclamation-triangle"></i>
            <p>Error loading services. Please refresh the page.</p>
          </div>`;
      });
  }

  // Initial load
  loadServices();
}
    
    // APPOINTMENTS
if (page === "appointments") {
  contentArea.innerHTML = `
    <h1>Appointments</h1>
    <p>View and manage all customer bookings.</p>

    <!-- STATS -->
    <div class="mgr-queue-stats" style="margin-bottom:24px;">
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon waiting-icon"><i class="fas fa-hourglass-half"></i></div>
        <div><span id="apt-stat-pending">0</span><p>Pending</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon serving-icon"><i class="fas fa-calendar-check"></i></div>
        <div><span id="apt-stat-confirmed">0</span><p>Confirmed</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon done-icon"><i class="fas fa-check-circle"></i></div>
        <div><span id="apt-stat-completed">0</span><p>Completed</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon time-icon"><i class="fas fa-times-circle"></i></div>
        <div><span id="apt-stat-cancelled">0</span><p>Cancelled</p></div>
      </div>
    </div>

    <!-- FILTERS & SEARCH -->
    <div class="apt-toolbar">
      <div class="queue-filters">
        <button class="filter-btn apt-filter active" data-filter="all">All</button>
        <button class="filter-btn apt-filter" data-filter="pending">Pending</button>
        <button class="filter-btn apt-filter" data-filter="confirmed">Confirmed</button>
        <button class="filter-btn apt-filter" data-filter="completed">Completed</button>
        <button class="filter-btn apt-filter" data-filter="cancelled">Cancelled</button>
      </div>
      <div class="apt-search-wrap">
        <i class="fas fa-search"></i>
        <input type="text" id="apt-search" placeholder="Search customer or staff...">
      </div>
    </div>

    <!-- TABLE -->
    <div class="mgr-table-wrap" style="margin-top:16px;">
      <table class="mgr-queue-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Customer</th>
            <th>Services</th>
            <th>Stylist</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="apt-tbody">
          <tr><td colspan="8" class="q-empty"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>
        </tbody>
      </table>
    </div>
  `;

  let aptFilter  = 'all';
  let aptSearch  = '';
  let allAptData = [];

  // FILTER BUTTONS
  document.querySelectorAll('.apt-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.apt-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      aptFilter = btn.dataset.filter;
      renderAptTable();
    });
  });

  // SEARCH
  document.getElementById('apt-search').addEventListener('input', function() {
    aptSearch = this.value.toLowerCase();
    renderAptTable();
  });

  // LOAD APPOINTMENTS
  function loadAppointments() {
    fetch('get_appointments.php')
      .then(r => r.json())
      .then(data => {
        allAptData = data;
        updateAptStats(data);
        renderAptTable();
      });
  }

  // STATS
  function updateAptStats(data) {
    document.getElementById('apt-stat-pending').textContent   = data.filter(a => a.status === 'pending').length;
    document.getElementById('apt-stat-confirmed').textContent = data.filter(a => a.status === 'confirmed').length;
    document.getElementById('apt-stat-completed').textContent = data.filter(a => a.status === 'completed').length;
    document.getElementById('apt-stat-cancelled').textContent = data.filter(a => a.status === 'cancelled').length;
  }

  // RENDER TABLE
  function renderAptTable() {
    let data = allAptData;

    // Filter by status
    if (aptFilter !== 'all') data = data.filter(a => a.status === aptFilter);

    // Search
    if (aptSearch) {
      data = data.filter(a =>
        a.customer_name.toLowerCase().includes(aptSearch) ||
        a.staff_name.toLowerCase().includes(aptSearch) ||
        a.services.toLowerCase().includes(aptSearch)
      );
    }

    const tbody = document.getElementById('apt-tbody');
    if (!tbody) return;

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="q-empty"><i class="fas fa-calendar-times"></i> No appointments found</td></tr>`;
      return;
    }

    const statusClass = {
      pending:   'badge-waiting',
      confirmed: 'badge-serving',
      completed: 'badge-done',
      cancelled: 'badge-cancelled'
    };

    const statusIcon = {
      pending:   'fas fa-hourglass-half',
      confirmed: 'fas fa-calendar-check',
      completed: 'fas fa-check',
      cancelled: 'fas fa-times'
    };

    tbody.innerHTML = data.map((a, i) => {
      const dateStr = new Date(a.appointment_date + 'T00:00:00')
        .toLocaleDateString('en-ZA', { day:'2-digit', month:'short', year:'numeric' });
      const timeStr = new Date('1970-01-01T' + a.appointment_time)
        .toLocaleTimeString('en-ZA', { hour:'2-digit', minute:'2-digit' });

      const isPast = new Date(a.appointment_date) < new Date(new Date().toDateString());

      const actions = a.status === 'pending' ? `
        <button class="act-btn act-serve apt-confirm-btn" data-id="${a.appointment_id}" title="Confirm">
          <i class="fas fa-check"></i> Confirm
        </button>
        <button class="act-btn apt-cancel-btn" data-id="${a.appointment_id}" title="Cancel"
          style="background:#fff0f0;color:#d94f4f;border:1px solid #f5c5c555;margin-left:4px;">
          <i class="fas fa-times"></i>
        </button>` :
        a.status === 'confirmed' ? `
        <button class="act-btn act-complete apt-complete-btn" data-id="${a.appointment_id}" title="Mark Complete">
          <i class="fas fa-check-double"></i> Done
        </button>
        <button class="act-btn apt-cancel-btn" data-id="${a.appointment_id}" title="Cancel"
          style="background:#fff0f0;color:#d94f4f;border:1px solid #f5c5c555;margin-left:4px;">
          <i class="fas fa-times"></i>
        </button>` :
        `<span class="act-done"><i class="fas fa-check-double"></i></span>`;

      return `
        <tr>
          <td><span class="pos-badge">${i + 1}</span></td>
          <td>
            <div class="apt-customer">
              <span class="customer-name">${escApt(a.customer_name)}</span>
              ${a.notes ? `<span class="apt-note" title="${escApt(a.notes)}"><i class="fas fa-sticky-note"></i></span>` : ''}
            </div>
          </td>
          <td><span class="apt-services">${escApt(a.services)}</span></td>
          <td>
            <div class="apt-staff">
              <i class="fas fa-user-tie" style="color:var(--gold);font-size:11px;"></i>
              ${escApt(a.staff_name)}
            </div>
          </td>
          <td class="wait-cell">${dateStr}</td>
          <td class="wait-cell">${timeStr}</td>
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

    // Attach events
    document.querySelectorAll('.apt-confirm-btn').forEach(btn =>
      btn.addEventListener('click', () => aptUpdateStatus(btn.dataset.id, 'confirmed')));
    document.querySelectorAll('.apt-complete-btn').forEach(btn =>
      btn.addEventListener('click', () => aptUpdateStatus(btn.dataset.id, 'completed')));
    document.querySelectorAll('.apt-cancel-btn').forEach(btn =>
      btn.addEventListener('click', () => aptCancelConfirm(btn.dataset.id)));
  }

  // UPDATE STATUS
  function aptUpdateStatus(id, status) {
    fetch('update_appointment.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `appointment_id=${id}&status=${status}`
    })
    .then(r => r.json())
    .then(data => { if (data.success) loadAppointments(); });
  }

  // CANCEL WITH CONFIRM MODAL
  function aptCancelConfirm(id) {
    const appt = allAptData.find(a => a.appointment_id == id);
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box">
        <div class="delete-modal-body">
          <div class="warning-icon"><i class="fas fa-calendar-times"></i></div>
          <h3 style="font-family:'Cormorant Garamond',serif;font-size:20px;margin-bottom:8px;color:var(--text-dark)">Cancel Appointment?</h3>
          <p>Cancel the booking for <strong>${appt ? escApt(appt.customer_name) : 'this customer'}</strong>? The customer will need to rebook.</p>
        </div>
        <div class="delete-modal-footer">
          <button class="btn-cancel" id="apt-cancel-no">Keep It</button>
          <button class="btn-confirm-delete" id="apt-cancel-yes">
            <i class="fas fa-times"></i> Cancel Booking
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    const close = () => document.body.removeChild(overlay);
    document.getElementById('apt-cancel-no').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.getElementById('apt-cancel-yes').addEventListener('click', () => {
      aptUpdateStatus(id, 'cancelled');
      close();
    });
  }

  function escApt(str) {
    return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  loadAppointments();
}

   
// QUEUE
if (page === "queue") {
  contentArea.innerHTML = `
    <h1>Queue Management</h1>
    <p>Monitor and manage walk-in customer queue in real time.</p>

    <!-- STATS ROW -->
    <div class="mgr-queue-stats">
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon waiting-icon"><i class="fas fa-hourglass-half"></i></div>
        <div>
          <span id="mgr-stat-waiting">0</span>
          <p>Waiting</p>
        </div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon serving-icon"><i class="fas fa-cut"></i></div>
        <div>
          <span id="mgr-stat-serving">0</span>
          <p>In Service</p>
        </div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon done-icon"><i class="fas fa-check-circle"></i></div>
        <div>
          <span id="mgr-stat-done">0</span>
          <p>Completed Today</p>
        </div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon time-icon"><i class="fas fa-clock"></i></div>
        <div>
          <span id="mgr-stat-wait">0 min</span>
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
            <input type="text" id="mgr-customer-name" placeholder="e.g. Thabo Nkosi">
          </div>
          <div class="form-group">
            <label>Service <span style="font-weight:400;text-transform:none;letter-spacing:0;color:#bbb">(optional)</span></label>
            <select id="mgr-service-select">
              <option value="">— No preference —</option>
            </select>
          </div>
          <div class="form-group" style="display:flex;align-items:flex-end;">
            <button class="btn-primary" id="mgr-add-btn" style="margin-bottom:0">
              <i class="fas fa-arrow-right"></i> Add to Queue
            </button>
          </div>
        </div>
        <p class="mgr-add-error" id="mgr-add-error"></p>
      </div>
    </div>

    <!-- PIPELINE -->
    <div class="mgr-section-header">
      <h2><i class="fas fa-stream"></i> Live Pipeline</h2>
    </div>
    <div class="mgr-pipeline" id="mgr-pipeline"></div>

    <!-- QUEUE TABLE -->
    <div class="mgr-section-header" style="margin-top:24px;">
      <h2><i class="fas fa-list-ol"></i> Queue List</h2>
      <div class="queue-filters">
        <button class="filter-btn mgr-filter active" data-filter="active">Active</button>
        <button class="filter-btn mgr-filter" data-filter="all">All</button>
        <button class="filter-btn mgr-filter" data-filter="completed">Completed</button>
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
        <tbody id="mgr-queue-tbody">
          <tr><td colspan="7" class="q-empty"><i class="fas fa-coffee"></i> Queue is empty</td></tr>
        </tbody>
      </table>
    </div>
  `;

  let mgrFilter = 'active';

  // Load services into dropdown
  fetch('../queue/get_services.php')
    .then(r => r.json())
    .then(services => {
      const sel = document.getElementById('mgr-service-select');
      services.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.service_id;
        opt.textContent = `${s.service_name} (${s.duration} min)`;
        sel.appendChild(opt);
      });
    });

  // ADD TO QUEUE
  document.getElementById('mgr-add-btn').addEventListener('click', () => {
    const name      = document.getElementById('mgr-customer-name').value.trim();
    const serviceId = document.getElementById('mgr-service-select').value;
    const errorEl   = document.getElementById('mgr-add-error');

    if (!name) { errorEl.textContent = 'Please enter a customer name.'; return; }
    errorEl.textContent = '';

    fetch('../queue/add_to_queue.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `customer_name=${encodeURIComponent(name)}&service_id=${encodeURIComponent(serviceId)}`
    })
    .then(r => r.json())
    .then(data => {
      if (data.success) {
        document.getElementById('mgr-customer-name').value = '';
        document.getElementById('mgr-service-select').value = '';
        mgrLoadQueue();
      } else {
        errorEl.textContent = data.message || 'Error adding to queue.';
      }
    });
  });

  // FILTER BUTTONS
  document.querySelectorAll('.mgr-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mgr-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      mgrFilter = btn.dataset.filter;
      mgrLoadQueue();
    });
  });

  // UPDATE STATUS
  function mgrUpdateStatus(queueId, action) {
    fetch('../queue/update_queue_status.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `queue_id=${queueId}&action=${action}`
    })
    .then(r => r.json())
    .then(data => { if (data.success) mgrLoadQueue(); });
  }

  // REMOVE FROM QUEUE
  function mgrRemoveEntry(queueId, name) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box">
        <div class="delete-modal-body">
          <div class="warning-icon"><i class="fas fa-user-times"></i></div>
          <h3 style="font-family:'Cormorant Garamond',serif;font-size:20px;margin-bottom:8px;color:var(--text-dark)">Remove from Queue?</h3>
          <p>Remove <strong>${name}</strong> from the queue?</p>
        </div>
        <div class="delete-modal-footer">
          <button class="btn-cancel" id="mgr-cancel-remove">Cancel</button>
          <button class="btn-confirm-delete" id="mgr-confirm-remove">
            <i class="fas fa-times"></i> Remove
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    const close = () => document.body.removeChild(overlay);
    document.getElementById('mgr-cancel-remove').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.getElementById('mgr-confirm-remove').addEventListener('click', () => {
      fetch('../queue/remove_from_queue.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `queue_id=${queueId}`
      })
      .then(r => r.json())
      .then(data => { if (data.success) { close(); mgrLoadQueue(); } });
    });
  }

  // PIPELINE
  function mgrRenderPipeline(data) {
    const pipe = document.getElementById('mgr-pipeline');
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
          <p class="pipe-name">${truncateMgr(entry.customer_name, 10)}</p>
          ${isServing ? '<span class="pipe-now">NOW</span>' : ''}
        </div>
        ${i < active.length - 1 ? '<div class="pipe-arrow"><i class="fas fa-chevron-right"></i></div>' : ''}
      `;
    }).join('');
  }

  // TABLE
  function mgrRenderTable(data) {
    const tbody = document.getElementById('mgr-queue-tbody');
    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="q-empty"><i class="fas fa-coffee"></i> Queue is empty</td></tr>`;
      return;
    }

    const statusClass  = { waiting: 'badge-waiting', serving: 'badge-serving', completed: 'badge-done' };
    const statusLabel  = {
      waiting:   '<i class="fas fa-hourglass-half"></i> Waiting',
      serving:   '<i class="fas fa-cut"></i> In Service',
      completed: '<i class="fas fa-check"></i> Done'
    };

    tbody.innerHTML = data.map(entry => {
      const wait = entry.estimated_wait > 0
        ? `~${entry.estimated_wait} min`
        : (entry.status === 'serving' ? '<span class="now-text">Now!</span>' : '—');

      const joined = new Date(entry.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const actions = entry.status === 'waiting' ? `
        <button class="act-btn act-serve mgr-serve-btn" data-id="${entry.queue_id}">
          <i class="fas fa-play"></i> Start
        </button>
        <button class="act-btn mgr-rm-btn" data-id="${entry.queue_id}" data-name="${entry.customer_name}" style="background:#fff0f0;color:#d94f4f;border:1px solid #f5c5c555;margin-left:4px;">
          <i class="fas fa-times"></i>
        </button>` :
        entry.status === 'serving' ? `
        <button class="act-btn act-complete mgr-complete-btn" data-id="${entry.queue_id}">
          <i class="fas fa-check"></i> Done
        </button>` :
        `<span class="act-done"><i class="fas fa-check-double"></i></span>`;

      return `
        <tr class="${entry.status === 'serving' ? 'serving-row' : ''}">
          <td><span class="pos-badge">${entry.position}</span></td>
          <td><span class="customer-name">${escMgr(entry.customer_name)}</span></td>
          <td>${entry.service_name ? escMgr(entry.service_name) : '<span class="no-svc">—</span>'}</td>
          <td class="wait-cell">${wait}</td>
          <td class="wait-cell">${joined}</td>
          <td><span class="status-badge ${statusClass[entry.status] || ''}">${statusLabel[entry.status] || entry.status}</span></td>
          <td>${actions}</td>
        </tr>
      `;
    }).join('');

    // Attach action events
    document.querySelectorAll('.mgr-serve-btn').forEach(btn =>
      btn.addEventListener('click', () => mgrUpdateStatus(btn.dataset.id, 'serve')));
    document.querySelectorAll('.mgr-complete-btn').forEach(btn =>
      btn.addEventListener('click', () => mgrUpdateStatus(btn.dataset.id, 'complete')));
    document.querySelectorAll('.mgr-rm-btn').forEach(btn =>
      btn.addEventListener('click', () => mgrRemoveEntry(btn.dataset.id, btn.dataset.name)));
  }

  // STATS
  function mgrUpdateStats(all) {
    document.getElementById('mgr-stat-waiting').textContent = all.filter(e => e.status === 'waiting').length;
    document.getElementById('mgr-stat-serving').textContent = all.filter(e => e.status === 'serving').length;
    document.getElementById('mgr-stat-done').textContent    = all.filter(e => e.status === 'completed').length;
    const totalWait = all
      .filter(e => e.status === 'waiting')
      .reduce((sum, e) => sum + (parseInt(e.duration) || 20), 0);
    document.getElementById('mgr-stat-wait').textContent = totalWait + ' min';
  }

  // LOAD QUEUE
  function mgrLoadQueue() {
    fetch(`../queue/get_queue.php?filter=${mgrFilter}`)
      .then(r => r.json())
      .then(data => {
        mgrRenderPipeline(data);
        mgrRenderTable(data);
      });

    // Always fetch all for stats
    fetch('../queue/get_queue.php?filter=all')
      .then(r => r.json())
      .then(all => mgrUpdateStats(all));
  }

  function truncateMgr(str, n) { return str.length > n ? str.slice(0, n) + '…' : str; }
  function escMgr(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  mgrLoadQueue();

  // Clear any previous interval and set new one
  if (window.mgrQueueInterval) clearInterval(window.mgrQueueInterval);
  window.mgrQueueInterval = setInterval(mgrLoadQueue, 5000);
}

    // STAFF SCHEDULE
if (page === "schedule") {
  contentArea.innerHTML = `
    <h1>Staff Schedule</h1>
    <p>Manage working hours, breaks, and days off for each staff member.</p>

    <div class="sch-layout">

      <!-- LEFT: FORM PANEL -->
      <div class="sch-form-panel">

        <!-- Staff Selector -->
        <div class="sch-staff-selector" id="sch-staff-list">
          <p class="sch-loading"><i class="fas fa-spinner fa-spin"></i> Loading staff...</p>
        </div>

        <!-- Add Schedule Form -->
        <div class="sch-form-card">
          <h2>Add Schedule Entry</h2>

          <div class="form-group">
            <label>Type</label>
            <div class="sch-type-tabs">
              <button class="sch-type-btn active" data-type="work">
                <i class="fas fa-briefcase"></i> Work
              </button>
              <button class="sch-type-btn" data-type="break">
                <i class="fas fa-coffee"></i> Break
              </button>
              <button class="sch-type-btn" data-type="off">
                <i class="fas fa-calendar-times"></i> Day Off
              </button>
            </div>
          </div>

          <!-- RECURRING (work / break) -->
          <div id="sch-recurring-section">
            <div class="form-group">
              <label>Day of Week</label>
              <div class="sch-day-grid">
                ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i) => `
                  <label class="sch-day-chip">
                    <input type="checkbox" name="dow" value="${i}"> ${d}
                  </label>`).join('')}
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Start Time</label>
                <input type="time" id="sch-start">
              </div>
              <div class="form-group">
                <label>End Time</label>
                <input type="time" id="sch-end">
              </div>
            </div>
          </div>

          <!-- SPECIFIC DATE (off) -->
          <div id="sch-date-section" style="display:none">
            <div class="form-group">
              <label>Date</label>
              <input type="date" id="sch-date">
            </div>
            <div class="form-group">
              <label>Reason <span style="font-weight:400;text-transform:none;color:#bbb">(optional)</span></label>
              <input type="text" id="sch-reason" placeholder="e.g. Public holiday, Sick leave">
            </div>
          </div>

          <p class="sch-error" id="sch-error"></p>
          <button class="btn-primary" id="sch-save-btn">
            <i class="fas fa-plus"></i> Add Entry
          </button>
        </div>
      </div>

      <!-- RIGHT: SCHEDULE VIEW -->
      <div class="sch-view-panel">

        <div class="sch-view-header">
          <h2 id="sch-view-title"><i class="fas fa-calendar-week"></i> Select a staff member</h2>
          <div class="queue-filters">
            <button class="filter-btn sch-view-tab active" data-tab="week">Weekly</button>
            <button class="filter-btn sch-view-tab" data-tab="off">Days Off</button>
          </div>
        </div>

        <!-- WEEKLY GRID -->
        <div id="sch-week-view">
          <div class="sch-week-grid" id="sch-week-grid">
            <p class="sch-hint"><i class="fas fa-arrow-left"></i> Select a staff member to view their schedule</p>
          </div>
        </div>

        <!-- DAYS OFF LIST -->
        <div id="sch-off-view" style="display:none">
          <div id="sch-off-list">
            <p class="sch-hint">No days off recorded.</p>
          </div>
        </div>

      </div>
    </div>
  `;

  let selectedStaffId   = null;
  let selectedStaffName = '';
  let selectedType      = 'work';
  let currentTab        = 'week';
  let allSchedule       = [];

  const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const DAY_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  // ── LOAD STAFF LIST ──────────────────────────────
  fetch('get_staff.php')
    .then(r => r.json())
    .then(staff => {
      const container = document.getElementById('sch-staff-list');
      if (staff.length === 0) {
        container.innerHTML = '<p class="sch-hint">No staff members found.</p>';
        return;
      }
      container.innerHTML = staff.map(s => `
        <div class="sch-staff-chip" data-id="${s.staff_id}" data-name="${s.name}">
          <div class="sch-staff-avatar">
            <img src="${s.image}" alt="${s.name}">
          </div>
          <div>
            <span class="sch-staff-name">${s.name}</span>
            <span class="sch-staff-role">${s.role}</span>
          </div>
        </div>
      `).join('');

      document.querySelectorAll('.sch-staff-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          document.querySelectorAll('.sch-staff-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          selectedStaffId   = chip.dataset.id;
          selectedStaffName = chip.dataset.name;
          document.getElementById('sch-view-title').innerHTML =
            `<i class="fas fa-calendar-week"></i> ${selectedStaffName}'s Schedule`;
          loadSchedule();
        });
      });
    });

  // ── TYPE TABS ────────────────────────────────────
  document.querySelectorAll('.sch-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sch-type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedType = btn.dataset.type;
      document.getElementById('sch-recurring-section').style.display =
        selectedType === 'off' ? 'none' : 'block';
      document.getElementById('sch-date-section').style.display =
        selectedType === 'off' ? 'block' : 'none';
    });
  });

  // ── VIEW TABS ────────────────────────────────────
  document.querySelectorAll('.sch-view-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sch-view-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTab = btn.dataset.tab;
      document.getElementById('sch-week-view').style.display = currentTab === 'week' ? 'block' : 'none';
      document.getElementById('sch-off-view').style.display  = currentTab === 'off'  ? 'block' : 'none';
      renderSchedule();
    });
  });

  // ── SAVE ENTRY ───────────────────────────────────
  document.getElementById('sch-save-btn').addEventListener('click', () => {
    const errorEl = document.getElementById('sch-error');
    errorEl.textContent = '';

    if (!selectedStaffId) {
      errorEl.textContent = 'Please select a staff member first.';
      return;
    }

    let body = `staff_id=${selectedStaffId}&type=${selectedType}`;

    if (selectedType === 'off') {
      const date   = document.getElementById('sch-date').value;
      const reason = document.getElementById('sch-reason').value.trim();
      if (!date) { errorEl.textContent = 'Please select a date.'; return; }
      body += `&specific_date=${date}&reason=${encodeURIComponent(reason)}`;
    } else {
      const checked = [...document.querySelectorAll('input[name="dow"]:checked')].map(i => i.value);
      const start   = document.getElementById('sch-start').value;
      const end     = document.getElementById('sch-end').value;
      if (checked.length === 0) { errorEl.textContent = 'Please select at least one day.'; return; }
      if (!start || !end)       { errorEl.textContent = 'Please set start and end times.'; return; }
      if (start >= end)         { errorEl.textContent = 'End time must be after start time.'; return; }
      body += `&days=${checked.join(',')}&start_time=${start}&end_time=${end}`;
    }

    fetch('save_schedule.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body
    })
    .then(r => r.json())
    .then(data => {
      if (data.success) {
        errorEl.style.color = '#2d8c4e';
        errorEl.textContent = '✔ Schedule saved!';
        setTimeout(() => { errorEl.textContent = ''; errorEl.style.color = ''; }, 2000);
        loadSchedule();
      } else {
        errorEl.textContent = data.message || 'Error saving schedule.';
      }
    });
  });

  // ── LOAD SCHEDULE ────────────────────────────────
  function loadSchedule() {
    if (!selectedStaffId) return;
    fetch(`get_schedule.php?staff_id=${selectedStaffId}`)
      .then(r => r.json())
      .then(data => {
        allSchedule = data;
        renderSchedule();
      });
  }

  // ── RENDER ───────────────────────────────────────
  function renderSchedule() {
    if (currentTab === 'week') renderWeekGrid();
    else renderOffList();
  }

  function renderWeekGrid() {
    const grid = document.getElementById('sch-week-grid');
    const workEntries  = allSchedule.filter(e => e.type === 'work');
    const breakEntries = allSchedule.filter(e => e.type === 'break');

    if (workEntries.length === 0 && breakEntries.length === 0) {
      grid.innerHTML = '<p class="sch-hint">No working hours set for this staff member.</p>';
      return;
    }

    grid.innerHTML = [1,2,3,4,5,6,0].map(dow => {
      const dayWork   = workEntries.filter(e => parseInt(e.day_of_week) === dow);
      const dayBreaks = breakEntries.filter(e => parseInt(e.day_of_week) === dow);
      const isEmpty   = dayWork.length === 0 && dayBreaks.length === 0;

      return `
        <div class="sch-day-col ${isEmpty ? 'sch-day-off-col' : ''}">
          <div class="sch-day-header">${DAYS[dow].slice(0,3)}</div>
          <div class="sch-day-body">
            ${isEmpty ? '<span class="sch-off-tag">—</span>' : ''}
            ${dayWork.map(e => `
              <div class="sch-entry sch-work-entry">
                <i class="fas fa-briefcase"></i>
                <span>${e.start_time.slice(0,5)} – ${e.end_time.slice(0,5)}</span>
                <button class="sch-del-btn" onclick="deleteSchedule(${e.schedule_id})">
                  <i class="fas fa-times"></i>
                </button>
              </div>`).join('')}
            ${dayBreaks.map(e => `
              <div class="sch-entry sch-break-entry">
                <i class="fas fa-coffee"></i>
                <span>${e.start_time.slice(0,5)} – ${e.end_time.slice(0,5)}</span>
                <button class="sch-del-btn" onclick="deleteSchedule(${e.schedule_id})">
                  <i class="fas fa-times"></i>
                </button>
              </div>`).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderOffList() {
    const offList = document.getElementById('sch-off-list');
    const offEntries = allSchedule
      .filter(e => e.type === 'off')
      .sort((a, b) => new Date(a.specific_date) - new Date(b.specific_date));

    if (offEntries.length === 0) {
      offList.innerHTML = '<p class="sch-hint">No days off recorded for this staff member.</p>';
      return;
    }

    offList.innerHTML = offEntries.map(e => {
      const d = new Date(e.specific_date + 'T00:00:00');
      const dateStr = d.toLocaleDateString('en-ZA', { weekday:'long', day:'2-digit', month:'long', year:'numeric' });
      const isPast  = d < new Date(new Date().toDateString());
      return `
        <div class="sch-off-entry ${isPast ? 'sch-past' : ''}">
          <div class="sch-off-date-badge">
            <span>${d.getDate()}</span>
            <small>${d.toLocaleString('en-ZA',{month:'short'})}</small>
          </div>
          <div class="sch-off-info">
            <strong>${dateStr}</strong>
            <span>${e.reason || 'No reason specified'}</span>
          </div>
          <button class="sch-del-btn sch-del-lg" onclick="deleteSchedule(${e.schedule_id})">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      `;
    }).join('');
  }

  // ── DELETE ───────────────────────────────────────
  window.deleteSchedule = function(id) {
    if (!confirm('Remove this schedule entry?')) return;
    fetch('delete_schedule.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `schedule_id=${id}`
    })
    .then(r => r.json())
    .then(data => { if (data.success) loadSchedule(); });
  };
}

    // PAYMENTS
    // PAYMENTS
if (page === "payments") {
  contentArea.innerHTML = `
    <h1>Payments</h1>
    <p>Track and record payments for completed services.</p>

    <!-- DAILY SUMMARY CARDS -->
    <div class="mgr-queue-stats" style="margin-bottom:24px;">
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon serving-icon"><i class="fas fa-coins"></i></div>
        <div><span id="pay-stat-total">R0.00</span><p>Today's Earnings</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon waiting-icon"><i class="fas fa-receipt"></i></div>
        <div><span id="pay-stat-count">0</span><p>Transactions Today</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon done-icon"><i class="fas fa-money-bill-wave"></i></div>
        <div><span id="pay-stat-cash">R0.00</span><p>Cash</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon time-icon"><i class="fas fa-credit-card"></i></div>
        <div><span id="pay-stat-card">R0.00</span><p>Card / EFT</p></div>
      </div>
    </div>

    <!-- TABS -->
    <div class="mgr-section-header">
      <h2><i class="fas fa-clock"></i> Pending Payments</h2>
      <span class="services-count" id="pay-pending-count">0 pending</span>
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
        <tbody id="pay-pending-tbody">
          <tr><td colspan="6" class="q-empty"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>
        </tbody>
      </table>
    </div>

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
        <tbody id="pay-history-tbody">
          <tr><td colspan="6" class="q-empty"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>
        </tbody>
      </table>
    </div>
  `;

  // ── LOAD DATA ──────────────────────────────────
  function loadPayments() {
    fetch('get_payments.php')
      .then(r => r.json())
      .then(data => {
        renderSummary(data.summary);
        renderPending(data.pending);
        renderHistory(data.paid);
      });
  }

  // ── SUMMARY ────────────────────────────────────
  function renderSummary(s) {
    document.getElementById('pay-stat-total').textContent = `R${parseFloat(s.total_earned).toFixed(2)}`;
    document.getElementById('pay-stat-count').textContent = s.total_transactions;
    document.getElementById('pay-stat-cash').textContent  = `R${parseFloat(s.cash_total).toFixed(2)}`;
    document.getElementById('pay-stat-card').textContent  = `R${(parseFloat(s.card_total) + parseFloat(s.eft_total)).toFixed(2)}`;
  }

  // ── PENDING TABLE ──────────────────────────────
  function renderPending(data) {
    const tbody = document.getElementById('pay-pending-tbody');
    const countEl = document.getElementById('pay-pending-count');
    if (countEl) countEl.textContent = `${data.length} pending`;

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="q-empty"><i class="fas fa-check-circle"></i> All payments are settled</td></tr>`;
      return;
    }

    tbody.innerHTML = data.map(p => {
      const dateStr = p.service_date
        ? new Date(p.service_date + 'T00:00:00').toLocaleDateString('en-ZA', { day:'2-digit', month:'short', year:'numeric' })
        : '—';
      const sourceBadge = p.source_type === 'appointment'
        ? `<span class="pay-source-badge pay-appt"><i class="fas fa-calendar-check"></i> Appointment</span>`
        : `<span class="pay-source-badge pay-queue"><i class="fas fa-users"></i> Walk-in</span>`;

      return `
        <tr>
          <td><span class="customer-name">${escPay(p.customer_name)}</span></td>
          <td>${sourceBadge}</td>
          <td><span class="apt-services">${escPay(p.services || '—')}</span></td>
          <td class="wait-cell">${dateStr}</td>
          <td class="pay-amount">R${parseFloat(p.amount).toFixed(2)}</td>
          <td>
            <button class="act-btn act-serve pay-record-btn"
              data-type="${p.source_type}"
              data-id="${p.source_id}"
              data-name="${escPay(p.customer_name)}"
              data-amount="${p.amount}">
              <i class="fas fa-credit-card"></i> Mark Paid
            </button>
          </td>
        </tr>
      `;
    }).join('');

    document.querySelectorAll('.pay-record-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        openPaymentModal(
          btn.dataset.type,
          btn.dataset.id,
          btn.dataset.name,
          btn.dataset.amount
        );
      });
    });
  }

  // ── HISTORY TABLE ──────────────────────────────
  function renderHistory(data) {
    const tbody = document.getElementById('pay-history-tbody');

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="q-empty"><i class="fas fa-history"></i> No payments recorded yet</td></tr>`;
      return;
    }

    const methodIcon = { Cash: 'fas fa-money-bill-wave', Card: 'fas fa-credit-card', EFT: 'fas fa-university' };
    const methodColor = { Cash: '#2d8c4e', Card: '#3a5fd9', EFT: '#c9974a' };

    tbody.innerHTML = data.map(p => {
      const paidAt = new Date(p.paid_at).toLocaleString('en-ZA', {
        day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'
      });
      const sourceBadge = p.source_type === 'appointment'
        ? `<span class="pay-source-badge pay-appt"><i class="fas fa-calendar-check"></i> Appt</span>`
        : `<span class="pay-source-badge pay-queue"><i class="fas fa-users"></i> Walk-in</span>`;

      return `
        <tr>
          <td><span class="customer-name">${escPay(p.customer_name)}</span></td>
          <td>${sourceBadge}</td>
          <td class="pay-amount pay-paid">R${parseFloat(p.amount).toFixed(2)}</td>
          <td>
            <span style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:${methodColor[p.payment_method]}">
              <i class="${methodIcon[p.payment_method]}"></i>${p.payment_method}
            </span>
          </td>
          <td class="wait-cell">${paidAt}</td>
          <td class="wait-cell">${escPay(p.notes || '—')}</td>
        </tr>
      `;
    }).join('');
  }

  // ── PAYMENT MODAL ──────────────────────────────
  function openPaymentModal(sourceType, sourceId, customerName, amount) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box">
        <div class="modal-header">
          <h3><i class="fas fa-credit-card" style="color:var(--gold);margin-right:8px;"></i> Record Payment</h3>
          <button class="modal-close" id="close-pay-modal"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body" style="gap:14px;">

          <div class="pay-modal-customer">
            <i class="fas fa-user-circle"></i>
            <div>
              <strong>${escPay(customerName)}</strong>
              <span>${sourceType === 'appointment' ? 'Appointment' : 'Walk-in Queue'}</span>
            </div>
          </div>

          <div class="form-group">
            <label>Amount (R)</label>
            <input type="number" id="pay-amount-input" value="${parseFloat(amount).toFixed(2)}" step="0.01" min="0">
          </div>

          <div class="form-group">
            <label>Payment Method</label>
            <div class="pay-method-grid">
              <label class="pay-method-chip active" data-method="Cash">
                <input type="radio" name="pay-method" value="Cash" checked>
                <i class="fas fa-money-bill-wave"></i> Cash
              </label>
              <label class="pay-method-chip" data-method="Card">
                <input type="radio" name="pay-method" value="Card">
                <i class="fas fa-credit-card"></i> Card
              </label>
              <label class="pay-method-chip" data-method="EFT">
                <input type="radio" name="pay-method" value="EFT">
                <i class="fas fa-university"></i> EFT
              </label>
            </div>
          </div>

          <div class="form-group">
            <label>Notes <span style="font-weight:400;text-transform:none;color:#bbb">(optional)</span></label>
            <input type="text" id="pay-notes-input" placeholder="e.g. Reference number, tip, etc.">
          </div>

          <p class="pay-modal-error" id="pay-modal-error"></p>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" id="cancel-pay">Cancel</button>
          <button class="btn-save" id="confirm-pay">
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
    document.getElementById('close-pay-modal').addEventListener('click', close);
    document.getElementById('cancel-pay').addEventListener('click', close);

    document.getElementById('confirm-pay').addEventListener('click', () => {
      const finalAmount = parseFloat(document.getElementById('pay-amount-input').value);
      const method      = overlay.querySelector('input[name="pay-method"]:checked')?.value;
      const notes       = document.getElementById('pay-notes-input').value.trim();
      const errorEl     = document.getElementById('pay-modal-error');

      if (!finalAmount || finalAmount <= 0) { errorEl.textContent = 'Please enter a valid amount.'; return; }
      if (!method) { errorEl.textContent = 'Please select a payment method.'; return; }
      errorEl.textContent = '';

      const confirmBtn = document.getElementById('confirm-pay');
      confirmBtn.disabled = true;
      confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

      fetch('record_payment.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `source_type=${sourceType}&source_id=${sourceId}&customer_name=${encodeURIComponent(customerName)}&amount=${finalAmount}&payment_method=${method}&notes=${encodeURIComponent(notes)}`
      })
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          close();
          loadPayments();
        } else {
          errorEl.textContent = data.message || 'Error recording payment.';
          confirmBtn.disabled = false;
          confirmBtn.innerHTML = '<i class="fas fa-check"></i> Confirm Payment';
        }
      });
    });
  }

  function escPay(str) {
    return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  loadPayments();
}

    // REPORTS
// REPORTS
if (page === "reports") {
  const today = new Date().toISOString().split('T')[0];

  contentArea.innerHTML = `
    <h1>Reports</h1>
    <p>Daily overview of salon operations, income, and activity.</p>

    <!-- DATE PICKER -->
    <div class="rpt-date-bar">
      <div class="rpt-date-wrap">
        <i class="fas fa-calendar-alt"></i>
        <input type="date" id="rpt-date" value="${today}" max="${today}">
      </div>
      <button class="btn-primary" id="rpt-load-btn" style="width:auto;padding:10px 22px;">
        <i class="fas fa-search"></i> Load Report
      </button>
    </div>

    <!-- SUMMARY CARDS -->
    <div class="mgr-queue-stats rpt-stats">
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon serving-icon"><i class="fas fa-users"></i></div>
        <div><span id="rpt-total-served">—</span><p>Customers Served</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon done-icon"><i class="fas fa-coins"></i></div>
        <div><span id="rpt-total-income">—</span><p>Total Income</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon waiting-icon"><i class="fas fa-calendar-check"></i></div>
        <div><span id="rpt-appt-count">—</span><p>Appointments</p></div>
      </div>
      <div class="mgr-stat-card">
        <div class="mgr-stat-icon time-icon"><i class="fas fa-users-cog"></i></div>
        <div><span id="rpt-queue-active">—</span><p>Active in Queue</p></div>
      </div>
    </div>

    <!-- INCOME BREAKDOWN -->
    <div class="rpt-income-row">
      <div class="rpt-income-card">
        <div class="rpt-income-icon cash-icon"><i class="fas fa-money-bill-wave"></i></div>
        <div>
          <span id="rpt-cash">R0.00</span>
          <p>Cash</p>
        </div>
      </div>
      <div class="rpt-income-card">
        <div class="rpt-income-icon card-icon"><i class="fas fa-credit-card"></i></div>
        <div>
          <span id="rpt-card">R0.00</span>
          <p>Card</p>
        </div>
      </div>
      <div class="rpt-income-card">
        <div class="rpt-income-icon eft-icon"><i class="fas fa-university"></i></div>
        <div>
          <span id="rpt-eft">R0.00</span>
          <p>EFT</p>
        </div>
      </div>
      <div class="rpt-income-card">
        <div class="rpt-income-icon tx-icon"><i class="fas fa-receipt"></i></div>
        <div>
          <span id="rpt-tx">0</span>
          <p>Transactions</p>
        </div>
      </div>
    </div>

    <!-- TWO COLUMN LAYOUT -->
    <div class="rpt-two-col">

      <!-- LEFT: APPOINTMENTS -->
      <div>
        <div class="mgr-section-header">
          <h2><i class="fas fa-calendar-check"></i> Appointments</h2>
          <span class="services-count" id="rpt-appt-badge">0</span>
        </div>
        <div class="mgr-table-wrap">
          <table class="mgr-queue-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Customer</th>
                <th>Services</th>
                <th>Stylist</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="rpt-appt-tbody">
              <tr><td colspan="5" class="q-empty"><i class="fas fa-spinner fa-spin"></i></td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- RIGHT: TOP SERVICES -->
      <div>
        <div class="mgr-section-header">
          <h2><i class="fas fa-star"></i> Top Services (30 days)</h2>
        </div>
        <div id="rpt-top-services">
          <p class="sch-hint">Loading...</p>
        </div>
      </div>

    </div>

    <!-- LIVE QUEUE -->
    <div class="mgr-section-header" style="margin-top:28px;">
      <h2><i class="fas fa-users"></i> Current Queue</h2>
      <span class="services-count" id="rpt-queue-badge">0 active</span>
    </div>
    <div class="mgr-table-wrap" style="margin-bottom:28px;">
      <table class="mgr-queue-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Customer</th>
            <th>Service</th>
            <th>Joined At</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="rpt-queue-tbody">
          <tr><td colspan="5" class="q-empty"><i class="fas fa-spinner fa-spin"></i></td></tr>
        </tbody>
      </table>
    </div>

    <!-- PAYMENTS -->
    <div class="mgr-section-header">
      <h2><i class="fas fa-credit-card"></i> Payments</h2>
      <span class="services-count" id="rpt-pay-badge">0</span>
    </div>
    <div class="mgr-table-wrap">
      <table class="mgr-queue-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Source</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody id="rpt-pay-tbody">
          <tr><td colspan="5" class="q-empty"><i class="fas fa-spinner fa-spin"></i></td></tr>
        </tbody>
      </table>
    </div>
  `;

  // ── LOAD ────────────────────────────────────────
  function loadReport(date) {
    const btn = document.getElementById('rpt-load-btn');
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...'; }

    fetch(`get_reports.php?date=${date}`)
      .then(r => r.json())
      .then(data => {
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-search"></i> Load Report'; }
        renderSummary(data.summary);
        renderAppointments(data.appointments);
        renderLiveQueue(data.live_queue);
        renderPayments(data.payments);
        renderTopServices(data.top_services);
      });
  }

  // ── SUMMARY ─────────────────────────────────────
  function renderSummary(s) {
    document.getElementById('rpt-total-served').textContent = s.total_served;
    document.getElementById('rpt-total-income').textContent = `R${parseFloat(s.total_income).toFixed(2)}`;
    document.getElementById('rpt-appt-count').textContent   = s.appt_served;
    document.getElementById('rpt-queue-active').textContent = s.queue_active;
    document.getElementById('rpt-cash').textContent = `R${parseFloat(s.cash).toFixed(2)}`;
    document.getElementById('rpt-card').textContent = `R${parseFloat(s.card).toFixed(2)}`;
    document.getElementById('rpt-eft').textContent  = `R${parseFloat(s.eft).toFixed(2)}`;
    document.getElementById('rpt-tx').textContent   = s.tx_count;
  }

  // ── APPOINTMENTS ─────────────────────────────────
  function renderAppointments(data) {
    const tbody = document.getElementById('rpt-appt-tbody');
    const badge = document.getElementById('rpt-appt-badge');
    if (badge) badge.textContent = data.length;

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="q-empty"><i class="fas fa-calendar-times"></i> No appointments</td></tr>`;
      return;
    }

    const statusClass = { pending:'badge-waiting', confirmed:'badge-serving', completed:'badge-done', cancelled:'badge-cancelled' };
    const statusIcon  = { pending:'fas fa-hourglass-half', confirmed:'fas fa-calendar-check', completed:'fas fa-check', cancelled:'fas fa-times' };

    tbody.innerHTML = data.map(a => {
      const timeStr = new Date('1970-01-01T' + a.appointment_time)
        .toLocaleTimeString('en-ZA', { hour:'2-digit', minute:'2-digit' });
      return `
        <tr>
          <td class="wait-cell">${timeStr}</td>
          <td><span class="customer-name">${escRpt(a.customer_name)}</span></td>
          <td><span class="apt-services">${escRpt(a.services)}</span></td>
          <td style="font-size:13px;color:var(--text-muted)">${escRpt(a.staff_name)}</td>
          <td>
            <span class="status-badge ${statusClass[a.status] || ''}">
              <i class="${statusIcon[a.status] || ''}"></i>
              ${a.status.charAt(0).toUpperCase() + a.status.slice(1)}
            </span>
          </td>
        </tr>
      `;
    }).join('');
  }

  // ── LIVE QUEUE ───────────────────────────────────
  function renderLiveQueue(data) {
    const tbody = document.getElementById('rpt-queue-tbody');
    const badge = document.getElementById('rpt-queue-badge');
    if (badge) badge.textContent = `${data.length} active`;

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="q-empty"><i class="fas fa-door-open"></i> Queue is empty</td></tr>`;
      return;
    }

    tbody.innerHTML = data.map((e, i) => {
      const joined = new Date(e.created_at).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
      const isServing = e.status === 'serving';
      return `
        <tr class="${isServing ? 'serving-row' : ''}">
          <td><span class="pos-badge">${i + 1}</span></td>
          <td><span class="customer-name">${escRpt(e.customer_name)}</span></td>
          <td style="font-size:13px;color:var(--text-muted)">${e.service_name ? escRpt(e.service_name) : '<span class="no-svc">—</span>'}</td>
          <td class="wait-cell">${joined}</td>
          <td>
            <span class="status-badge ${isServing ? 'badge-serving' : 'badge-waiting'}">
              <i class="fas ${isServing ? 'fa-cut' : 'fa-hourglass-half'}"></i>
              ${isServing ? 'In Service' : 'Waiting'}
            </span>
          </td>
        </tr>
      `;
    }).join('');
  }

  // ── PAYMENTS ─────────────────────────────────────
  function renderPayments(data) {
    const tbody = document.getElementById('rpt-pay-tbody');
    const badge = document.getElementById('rpt-pay-badge');
    if (badge) badge.textContent = data.length;

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="q-empty"><i class="fas fa-history"></i> No payments recorded</td></tr>`;
      return;
    }

    const methodColor = { Cash:'#2d8c4e', Card:'#3a5fd9', EFT:'#c9974a' };
    const methodIcon  = { Cash:'fas fa-money-bill-wave', Card:'fas fa-credit-card', EFT:'fas fa-university' };

    tbody.innerHTML = data.map(p => {
      const timeStr = new Date(p.paid_at).toLocaleTimeString('en-ZA', { hour:'2-digit', minute:'2-digit' });
      const srcBadge = p.source_type === 'appointment'
        ? `<span class="pay-source-badge pay-appt"><i class="fas fa-calendar-check"></i> Appt</span>`
        : `<span class="pay-source-badge pay-queue"><i class="fas fa-users"></i> Walk-in</span>`;
      return `
        <tr>
          <td><span class="customer-name">${escRpt(p.customer_name)}</span></td>
          <td>${srcBadge}</td>
          <td class="pay-amount pay-paid">R${parseFloat(p.amount).toFixed(2)}</td>
          <td>
            <span style="display:flex;align-items:center;gap:5px;font-size:12.5px;font-weight:600;color:${methodColor[p.payment_method]}">
              <i class="${methodIcon[p.payment_method]}"></i>${p.payment_method}
            </span>
          </td>
          <td class="wait-cell">${timeStr}</td>
        </tr>
      `;
    }).join('');
  }

  // ── TOP SERVICES ─────────────────────────────────
  function renderTopServices(data) {
    const wrap = document.getElementById('rpt-top-services');
    if (!data || data.length === 0) {
      wrap.innerHTML = '<p class="sch-hint">No data yet.</p>';
      return;
    }

    const maxCount = Math.max(...data.map(s => parseInt(s.count)));

    wrap.innerHTML = data.map((s, i) => {
      const pct = Math.round((s.count / maxCount) * 100);
      const medals = ['🥇','🥈','🥉'];
      return `
        <div class="rpt-top-svc-row">
          <div class="rpt-top-svc-header">
            <span class="rpt-top-svc-name">
              ${medals[i] || `<span class="rpt-rank">${i+1}</span>`}
              ${escRpt(s.service_name)}
            </span>
            <span class="rpt-top-svc-meta">
              ${s.count} booking${s.count != 1 ? 's' : ''} · R${parseFloat(s.revenue).toFixed(0)}
            </span>
          </div>
          <div class="rpt-bar-track">
            <div class="rpt-bar-fill" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  // ── EVENTS ───────────────────────────────────────
  document.getElementById('rpt-load-btn').addEventListener('click', () => {
    const date = document.getElementById('rpt-date').value;
    if (date) loadReport(date);
  });

  document.getElementById('rpt-date').addEventListener('change', function() {
    loadReport(this.value);
  });

  function escRpt(str) {
    return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  // Load today on open
  loadReport(today);
}

    // SETTINGS
    if (page === "settings") {
      contentArea.innerHTML = `
        <h1>Settings</h1>
        <p>Update system settings and account preferences.</p>
      `;
    }

  });
});