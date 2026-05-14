<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id'])) {
    header("Location: ../Home/index.php");
    exit();
}

if ($_SESSION['role'] !== 'customer') {
    echo "Access denied!";
    exit();
}

$customer_name = $_SESSION['name'];

$services_result = $conn->query("
    SELECT service_id, service_name, duration 
    FROM services 
    ORDER BY service_name ASC
");
$services = [];
while ($row = $services_result->fetch_assoc()) $services[] = $row;
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Salon Queue — De Legacies</title>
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
      <a href="../Home/index.php#contact">Contact</a>
      <a href="../queue/index.php" class="active">Queue</a>
      <a href="../booking/index.php">Booking</a>
      <a href="../Home/index.php#contact">Contact</a>
      <a href="../Logout/logout.php" class="nav-logout">
        <i class="fas fa-sign-out-alt"></i> Logout
      </a>
    </nav>
  </div>
</header>

<!-- HERO -->
<section class="queue-hero">
  <div class="queue-hero-content">
    <p class="queue-hero-label">LIVE QUEUE</p>
    <h1>Welcome, <?php echo htmlspecialchars($customer_name); ?></h1>
    <p>Pick a service and join the queue. We'll keep you updated in real time.</p>
  </div>
</section>

<div class="queue-page container">

  <!-- LEFT: JOIN FORM + TICKET -->
  <aside class="queue-sidebar">

    <!-- JOIN FORM -->
    <div class="q-card" id="join-card">
      <div class="q-card-header">
        <i class="fas fa-user-plus"></i>
        <h2>Join Queue</h2>
      </div>
      <div class="q-card-body">

        <!-- Name shown, not editable -->
        <div class="q-customer-greeting">
          <i class="fas fa-user-circle"></i>
          <span><?php echo htmlspecialchars($customer_name); ?></span>
        </div>

        <div class="q-form-group">
          <label>Service <span class="optional">(optional)</span></label>
          <select id="service-select">
            <option value="">— No preference —</option>
            <?php foreach ($services as $s): ?>
              <option value="<?php echo $s['service_id']; ?>" data-duration="<?php echo $s['duration']; ?>">
                <?php echo htmlspecialchars($s['service_name']); ?> (<?php echo $s['duration']; ?> min)
              </option>
            <?php endforeach; ?>
          </select>
        </div>

        <button class="q-btn-join" id="join-btn">
          <i class="fas fa-arrow-right"></i> Join Queue
        </button>
        <p class="q-error" id="join-error"></p>
      </div>
    </div>

    <!-- MY TICKET -->
    <div class="q-card ticket-card hidden" id="ticket-card">
      <div class="ticket-top">
        <p class="ticket-label">YOUR TICKET</p>
        <div class="ticket-number" id="ticket-number">#1</div>
      </div>
      <div class="ticket-body">
        <div class="ticket-row">
          <span><i class="fas fa-user"></i> Name</span>
          <strong id="ticket-name"><?php echo htmlspecialchars($customer_name); ?></strong>
        </div>
        <div class="ticket-row">
          <span><i class="fas fa-scissors"></i> Service</span>
          <strong id="ticket-service">—</strong>
        </div>
        <div class="ticket-row">
          <span><i class="fas fa-clock"></i> Est. Wait</span>
          <strong id="ticket-wait">—</strong>
        </div>
      </div>
      <div class="ticket-status" id="ticket-status-bar">
        <i class="fas fa-hourglass-half"></i> Waiting...
      </div>
      <button class="q-btn-new" id="new-ticket-btn">
        <i class="fas fa-times"></i> Leave Queue
      </button>
    </div>

  </aside>

  <!-- RIGHT: LIVE QUEUE -->
  <main class="queue-main">

    <div class="queue-main-header">
      <h2><i class="fas fa-list-ol"></i> Live Queue</h2>
      <div class="queue-filters">
        <button class="filter-btn active" data-filter="active">Active</button>
        <button class="filter-btn" data-filter="all">All</button>
        <button class="filter-btn" data-filter="completed">Completed</button>
      </div>
    </div>

    <div class="queue-pipeline" id="queue-pipeline"></div>

    <div class="queue-table-wrap">
      <table class="queue-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Customer</th>
            <th>Service</th>
            <th>Wait</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="queue-tbody">
          <tr><td colspan="5" class="q-empty"><i class="fas fa-coffee"></i> Queue is empty</td></tr>
        </tbody>
      </table>
    </div>

  </main>
</div>

<script src="script.js"></script>
</body>
</html>