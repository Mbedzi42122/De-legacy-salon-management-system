<?php
session_start();
include("../API/db_connect.php");

// Must be logged in as customer
if (!isset($_SESSION['user_id'])) {
    header("Location: ../Home/index.php");
    exit();
}

if ($_SESSION['role'] !== 'customer') {
    header("Location: ../Home/index.php");
    exit();
}

$customer_id   = $_SESSION['user_id'];
$customer_name = $_SESSION['name'];

// Fetch services
$services = [];
$srv = $conn->query("SELECT service_id, service_name, duration, price FROM services ORDER BY service_name ASC");
while ($row = $srv->fetch_assoc()) $services[] = $row;

// Fetch staff
$staff_list = [];
$stf = $conn->query("SELECT staff_id, name, role, image FROM staff ORDER BY name ASC");
while ($row = $stf->fetch_assoc()) $staff_list[] = $row;

// Fetch customer's bookings
$my_bookings = [];
$bk = $conn->prepare("
    SELECT 
        a.appointment_id,
        a.appointment_date,
        a.appointment_time,
        a.status,
        a.notes,
        s.name AS staff_name,
        s.role AS staff_role,
        GROUP_CONCAT(sv.service_name SEPARATOR ', ') AS services
    FROM appointments a
    JOIN staff s ON a.staff_id = s.staff_id
    JOIN appointment_services aps ON a.appointment_id = aps.appointment_id
    JOIN services sv ON aps.service_id = sv.service_id
    WHERE a.customer_id = ?
    GROUP BY a.appointment_id
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
");
$bk->bind_param("i", $customer_id);
$bk->execute();
$result = $bk->get_result();
while ($row = $result->fetch_assoc()) $my_bookings[] = $row;
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Book Appointment — De Legacies</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <link rel="stylesheet" href="style.css">
</head>
<body>

<!-- HEADER -->
<header class="header">
  <div class="container nav">
    <div class="logo-left">
      <img src="../Home/img/salon_logo.png" class="logo" alt="Salon Logo">
    </div>
    <nav class="nav-links">
      <a href="../Home/index.php">Home</a>
      <a href="../Home/index.php#services">Services</a>
      <a href="../Home/index.php#staff">Staff</a>
      <a href="../queue/index.php">Queue</a>
      <a href="../booking/index.php" class="active">Booking</a>
      <a href="../Home/index.php#contact">Contact</a>
      <a href="../Logout/logout.php" class="nav-logout">
        <i class="fas fa-sign-out-alt"></i> Logout
      </a>
    </nav>
  </div>
</header>

<!-- HERO -->
<section class="booking-hero">
  <div class="booking-hero-content">
    <p class="booking-hero-label">APPOINTMENTS</p>
    <h1>Book Your Visit</h1>
    <p>Hello <strong><?php echo htmlspecialchars($customer_name); ?></strong> — choose your services, pick a stylist, and select a time that works for you.</p>
  </div>
</section>

<div class="booking-page container">

  <!-- ══ LEFT: BOOKING FORM ══ -->
  <div class="booking-left">

    <!-- STEP INDICATOR -->
    <div class="steps-bar">
      <div class="step active" id="step-ind-1">
        <div class="step-circle">1</div>
        <span>Services</span>
      </div>
      <div class="step-line"></div>
      <div class="step" id="step-ind-2">
        <div class="step-circle">2</div>
        <span>Stylist</span>
      </div>
      <div class="step-line"></div>
      <div class="step" id="step-ind-3">
        <div class="step-circle">3</div>
        <span>Date & Time</span>
      </div>
      <div class="step-line"></div>
      <div class="step" id="step-ind-4">
        <div class="step-circle">4</div>
        <span>Confirm</span>
      </div>
    </div>

    <!-- STEP 1: SERVICES -->
    <div class="booking-step" id="step-1">
      <div class="step-header">
        <h2><i class="fas fa-scissors"></i> Select Services</h2>
        <p>You can choose one or more services.</p>
      </div>
      <div class="services-pick-grid">
        <?php foreach ($services as $s): ?>
          <div class="svc-pick-card" data-id="<?php echo $s['service_id']; ?>"
               data-name="<?php echo htmlspecialchars($s['service_name']); ?>"
               data-duration="<?php echo $s['duration']; ?>"
               data-price="<?php echo $s['price']; ?>">
            <div class="svc-pick-check"><i class="fas fa-check"></i></div>
            <h4><?php echo htmlspecialchars($s['service_name']); ?></h4>
            <div class="svc-pick-meta">
              <span><i class="fas fa-clock"></i> <?php echo $s['duration']; ?> min</span>
              <span><i class="fas fa-tag"></i> R<?php echo number_format($s['price'], 2); ?></span>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
      <div class="step-summary" id="svc-summary" style="display:none">
        <i class="fas fa-info-circle"></i>
        <span id="svc-summary-text"></span>
      </div>
      <p class="step-error" id="svc-error"></p>
      <button class="btn-next" id="next-1">Next: Choose Stylist <i class="fas fa-arrow-right"></i></button>
    </div>

    <!-- STEP 2: STAFF -->
    <div class="booking-step hidden" id="step-2">
      <div class="step-header">
        <h2><i class="fas fa-user-tie"></i> Choose a Stylist</h2>
        <p>Select who you'd like to serve you.</p>
      </div>
      <div class="staff-pick-grid">
        <?php foreach ($staff_list as $m): ?>
          <div class="staff-pick-card" data-id="<?php echo $m['staff_id']; ?>"
               data-name="<?php echo htmlspecialchars($m['name']); ?>">
            <div class="staff-pick-check"><i class="fas fa-check"></i></div>
            <div class="staff-pick-img">
              <img src="<?php echo htmlspecialchars($m['image']); ?>" alt="<?php echo htmlspecialchars($m['name']); ?>">
            </div>
            <h4><?php echo htmlspecialchars($m['name']); ?></h4>
            <span class="staff-pick-role"><?php echo htmlspecialchars($m['role']); ?></span>
          </div>
        <?php endforeach; ?>
      </div>
      <p class="step-error" id="staff-error"></p>
      <div class="step-nav">
        <button class="btn-back" id="back-2"><i class="fas fa-arrow-left"></i> Back</button>
        <button class="btn-next" id="next-2">Next: Pick Date & Time <i class="fas fa-arrow-right"></i></button>
      </div>
    </div>

    <!-- STEP 3: DATE & TIME -->
    <div class="booking-step hidden" id="step-3">
      <div class="step-header">
        <h2><i class="fas fa-calendar-alt"></i> Date & Time</h2>
        <p>Choose your preferred appointment slot.</p>
      </div>
      <div class="datetime-row">
        <div class="bk-form-group">
          <label>Appointment Date</label>
          <input type="date" id="appt-date" min="">
        </div>
        <div class="bk-form-group">
          <label>Preferred Time</label>
          <div class="time-slots-wrap">
            <div class="time-slots" id="time-slots">
              <p class="slots-hint"><i class="fas fa-calendar"></i> Pick a date first</p>
            </div>
          </div>
        </div>
      </div>
      <div class="bk-form-group">
        <label>Notes <span class="optional">(optional)</span></label>
        <textarea id="appt-notes" placeholder="Any special requests or notes..."></textarea>
      </div>
      <p class="step-error" id="dt-error"></p>
      <div class="step-nav">
        <button class="btn-back" id="back-3"><i class="fas fa-arrow-left"></i> Back</button>
        <button class="btn-next" id="next-3">Review Booking <i class="fas fa-arrow-right"></i></button>
      </div>
    </div>

    <!-- STEP 4: CONFIRM -->
    <div class="booking-step hidden" id="step-4">
      <div class="step-header">
        <h2><i class="fas fa-check-circle"></i> Confirm Booking</h2>
        <p>Review your details before confirming.</p>
      </div>
      <div class="confirm-card">
        <div class="confirm-row">
          <span><i class="fas fa-scissors"></i> Services</span>
          <strong id="conf-services">—</strong>
        </div>
        <div class="confirm-row">
          <span><i class="fas fa-user-tie"></i> Stylist</span>
          <strong id="conf-staff">—</strong>
        </div>
        <div class="confirm-row">
          <span><i class="fas fa-calendar"></i> Date</span>
          <strong id="conf-date">—</strong>
        </div>
        <div class="confirm-row">
          <span><i class="fas fa-clock"></i> Time</span>
          <strong id="conf-time">—</strong>
        </div>
        <div class="confirm-row">
          <span><i class="fas fa-hourglass-half"></i> Duration</span>
          <strong id="conf-duration">—</strong>
        </div>
        <div class="confirm-row">
          <span><i class="fas fa-tag"></i> Total</span>
          <strong id="conf-price" class="conf-price">—</strong>
        </div>
        <div class="confirm-row" id="conf-notes-row" style="display:none">
          <span><i class="fas fa-sticky-note"></i> Notes</span>
          <strong id="conf-notes">—</strong>
        </div>
      </div>
      <p class="step-error" id="conf-error"></p>
      <p class="step-success" id="conf-success"></p>
      <div class="step-nav">
        <button class="btn-back" id="back-4"><i class="fas fa-arrow-left"></i> Back</button>
        <button class="btn-confirm" id="confirm-btn">
          <i class="fas fa-calendar-check"></i> Confirm Booking
        </button>
      </div>
    </div>

  </div>

  <!-- ══ RIGHT: MY BOOKINGS ══ -->
  <div class="booking-right">
    <div class="my-bookings-header">
      <h2><i class="fas fa-history"></i> My Bookings</h2>
      <span class="bookings-count" id="bookings-count">
        <?php echo count($my_bookings); ?> booking<?php echo count($my_bookings) !== 1 ? 's' : ''; ?>
      </span>
    </div>

    <div id="bookings-list">
      <?php if (empty($my_bookings)): ?>
        <div class="no-bookings">
          <i class="fas fa-calendar-times"></i>
          <p>No bookings yet</p>
        </div>
      <?php else: ?>
        <?php foreach ($my_bookings as $b): ?>
          <?php
            $statusClass = [
              'pending'   => 'status-pending',
              'confirmed' => 'status-confirmed',
              'cancelled' => 'status-cancelled',
              'completed' => 'status-completed',
            ][$b['status']] ?? '';
            $date = date('D, d M Y', strtotime($b['appointment_date']));
            $time = date('h:i A', strtotime($b['appointment_time']));
            $canCancel = in_array($b['status'], ['pending', 'confirmed']);
          ?>
          <div class="booking-card" id="bk-<?php echo $b['appointment_id']; ?>">
            <div class="booking-card-top">
              <div class="booking-date-badge">
                <span class="bk-day"><?php echo date('d', strtotime($b['appointment_date'])); ?></span>
                <span class="bk-month"><?php echo date('M', strtotime($b['appointment_date'])); ?></span>
              </div>
              <div class="booking-card-info">
                <h4><?php echo htmlspecialchars($b['services']); ?></h4>
                <p><i class="fas fa-user-tie"></i> <?php echo htmlspecialchars($b['staff_name']); ?> · <?php echo htmlspecialchars($b['staff_role']); ?></p>
                <p><i class="fas fa-clock"></i> <?php echo $time; ?></p>
              </div>
              <span class="bk-status-badge <?php echo $statusClass; ?>">
                <?php echo ucfirst($b['status']); ?>
              </span>
            </div>
            <?php if ($canCancel): ?>
              <button class="btn-cancel-bk" onclick="cancelBooking(<?php echo $b['appointment_id']; ?>, this)">
                <i class="fas fa-times"></i> Cancel
              </button>
            <?php endif; ?>
          </div>
        <?php endforeach; ?>
      <?php endif; ?>
    </div>
  </div>

</div>

<script src="script.js"></script>
</body>
</html>