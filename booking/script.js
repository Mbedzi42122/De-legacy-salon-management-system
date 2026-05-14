// ── STATE ───────────────────────────────────────────
const state = {
  selectedServices: [],   // [{id, name, duration, price}]
  selectedStaffId:  null,
  selectedStaffName:'',
  selectedDate:     '',
  selectedTime:     '',
  notes:            ''
};

// ── STEP NAVIGATION ─────────────────────────────────
function goToStep(n) {
  document.querySelectorAll('.booking-step').forEach(s => s.classList.add('hidden'));
  document.getElementById(`step-${n}`).classList.remove('hidden');

  document.querySelectorAll('.step').forEach((s, i) => {
    s.classList.remove('active', 'done');
    if (i + 1 < n)  s.classList.add('done');
    if (i + 1 === n) s.classList.add('active');
  });
}

// ── STEP 1: SERVICE SELECTION ───────────────────────
document.querySelectorAll('.svc-pick-card').forEach(card => {
  card.addEventListener('click', () => {
    card.classList.toggle('selected');
    const id       = parseInt(card.dataset.id);
    const name     = card.dataset.name;
    const duration = parseInt(card.dataset.duration);
    const price    = parseFloat(card.dataset.price);

    if (card.classList.contains('selected')) {
      state.selectedServices.push({ id, name, duration, price });
    } else {
      state.selectedServices = state.selectedServices.filter(s => s.id !== id);
    }
    updateServiceSummary();
  });
});

function updateServiceSummary() {
  const summary = document.getElementById('svc-summary');
  const text    = document.getElementById('svc-summary-text');
  if (state.selectedServices.length === 0) {
    summary.style.display = 'none';
    return;
  }
  const totalDuration = state.selectedServices.reduce((s, x) => s + x.duration, 0);
  const totalPrice    = state.selectedServices.reduce((s, x) => s + x.price,    0);
  text.textContent = `${state.selectedServices.length} service(s) · ${totalDuration} min · R${totalPrice.toFixed(2)}`;
  summary.style.display = 'flex';
}

document.getElementById('next-1').addEventListener('click', () => {
  if (state.selectedServices.length === 0) {
    document.getElementById('svc-error').textContent = 'Please select at least one service.';
    return;
  }
  document.getElementById('svc-error').textContent = '';
  goToStep(2);
});

// ── STEP 2: STAFF SELECTION ─────────────────────────
document.querySelectorAll('.staff-pick-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.staff-pick-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    state.selectedStaffId   = parseInt(card.dataset.id);
    state.selectedStaffName = card.dataset.name;
  });
});

document.getElementById('back-2').addEventListener('click', () => goToStep(1));
document.getElementById('next-2').addEventListener('click', () => {
  if (!state.selectedStaffId) {
    document.getElementById('staff-error').textContent = 'Please select a stylist.';
    return;
  }
  document.getElementById('staff-error').textContent = '';
  // Set min date to today
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('appt-date').min = today;
  goToStep(3);
});

// ── STEP 3: DATE & TIME ─────────────────────────────
const TIME_SLOTS = [
  '08:00','08:30','09:00','09:30','10:00','10:30',
  '11:00','11:30','12:00','12:30','13:00','13:30',
  '14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30'
];

document.getElementById('appt-date').addEventListener('change', function() {
  state.selectedDate = this.value;
  state.selectedTime = '';
  loadTimeSlots(this.value);
});

function loadTimeSlots(date) {
  const wrap = document.getElementById('time-slots');
  wrap.innerHTML = '<p class="slots-hint"><i class="fas fa-spinner fa-spin"></i> Checking availability...</p>';

  fetch(`check_availability.php?staff_id=${state.selectedStaffId}&date=${date}`)
    .then(r => r.json())
    .then(resp => {
      // Staff is off all day
      if (resp.day_off) {
        wrap.innerHTML = `
          <div class="slots-hint" style="grid-column:1/-1;color:#d94f4f;">
            <i class="fas fa-calendar-times"></i> Staff is not available on this date.
          </div>`;
        return;
      }

      const bookedSlots   = resp.booked        || [];
      const outsideSlots  = resp.outside_hours || [];
      const breakSlots    = resp.break_slots   || [];

      const now      = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const nowMins  = now.getHours()*60 + now.getMinutes();

      wrap.innerHTML = TIME_SLOTS.map(slot => {
        const [h, m]  = slot.split(':').map(Number);
        const slotMin = h*60 + m;

        const isPast    = date === todayStr && slotMin <= nowMins;
        const isBooked  = bookedSlots.includes(slot);
        const isOutside = outsideSlots.includes(slot);
        const isBreak   = breakSlots.includes(slot);
        const disabled  = isPast || isBooked || isOutside || isBreak;

        const label = isBooked   ? 'Booked'
                    : isBreak    ? 'Break'
                    : isOutside  ? 'Unavail.'
                    : isPast     ? 'Past'
                    : '';

        const extraClass = isBreak   ? 'slot-break'
                         : isOutside ? 'slot-outside'
                         : '';

        return `
          <div class="time-slot ${disabled ? 'slot-disabled' : ''} ${extraClass} ${state.selectedTime === slot ? 'slot-selected' : ''}"
               data-time="${slot}" ${disabled ? 'data-disabled="true"' : ''}>
            ${slot}
            ${label ? `<span class="slot-label">${label}</span>` : ''}
          </div>
        `;
      }).join('');

      document.querySelectorAll('.time-slot:not([data-disabled])').forEach(el => {
        el.addEventListener('click', () => {
          document.querySelectorAll('.time-slot').forEach(t => t.classList.remove('slot-selected'));
          el.classList.add('slot-selected');
          state.selectedTime = el.dataset.time;
        });
      });
    });
}

document.getElementById('back-3').addEventListener('click', () => goToStep(2));
document.getElementById('next-3').addEventListener('click', () => {
  if (!state.selectedDate) {
    document.getElementById('dt-error').textContent = 'Please select a date.';
    return;
  }
  if (!state.selectedTime) {
    document.getElementById('dt-error').textContent = 'Please select a time slot.';
    return;
  }
  document.getElementById('dt-error').textContent = '';
  state.notes = document.getElementById('appt-notes').value.trim();
  populateConfirm();
  goToStep(4);
});

// ── STEP 4: CONFIRM ─────────────────────────────────
function populateConfirm() {
  const totalDuration = state.selectedServices.reduce((s, x) => s + x.duration, 0);
  const totalPrice    = state.selectedServices.reduce((s, x) => s + x.price,    0);
  const dateObj       = new Date(state.selectedDate + 'T00:00:00');
  const dateStr       = dateObj.toLocaleDateString('en-ZA', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  const [h, m]        = state.selectedTime.split(':').map(Number);
  const timeStr       = new Date(0,0,0,h,m).toLocaleTimeString('en-ZA', { hour:'2-digit', minute:'2-digit' });

  document.getElementById('conf-services').textContent  = state.selectedServices.map(s => s.name).join(', ');
  document.getElementById('conf-staff').textContent     = state.selectedStaffName;
  document.getElementById('conf-date').textContent      = dateStr;
  document.getElementById('conf-time').textContent      = timeStr;
  document.getElementById('conf-duration').textContent  = totalDuration + ' minutes';
  document.getElementById('conf-price').textContent     = 'R' + totalPrice.toFixed(2);

  const notesRow = document.getElementById('conf-notes-row');
  if (state.notes) {
    document.getElementById('conf-notes').textContent = state.notes;
    notesRow.style.display = 'flex';
  } else {
    notesRow.style.display = 'none';
  }
}

document.getElementById('back-4').addEventListener('click', () => goToStep(3));

document.getElementById('confirm-btn').addEventListener('click', () => {
  const btn = document.getElementById('confirm-btn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Booking...';

  const serviceIds = state.selectedServices.map(s => s.id);

  fetch('create_booking.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      staff_id:   state.selectedStaffId,
      date:       state.selectedDate,
      time:       state.selectedTime,
      notes:      state.notes,
      service_ids: serviceIds
    })
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) {
      document.getElementById('conf-success').textContent = '✔ Booking confirmed! We\'ll see you soon.';
      document.getElementById('conf-error').textContent   = '';
      btn.innerHTML = '<i class="fas fa-check"></i> Booked!';
      btn.style.background = '#2d8c4e';
      setTimeout(() => location.reload(), 2000);
    } else {
      document.getElementById('conf-error').textContent = data.message || 'Booking failed. Please try again.';
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-calendar-check"></i> Confirm Booking';
    }
  });
});

// ── CANCEL BOOKING ──────────────────────────────────
function cancelBooking(appointmentId, btn) {
  if (!confirm('Are you sure you want to cancel this booking?')) return;
  btn.disabled = true;

  fetch('cancel_booking.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `appointment_id=${appointmentId}`
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) {
      const card = document.getElementById(`bk-${appointmentId}`);
      const badge = card.querySelector('.bk-status-badge');
      badge.className = 'bk-status-badge status-cancelled';
      badge.textContent = 'Cancelled';
      btn.remove();
    } else {
      alert(data.message || 'Could not cancel booking.');
      btn.disabled = false;
    }
  });
}