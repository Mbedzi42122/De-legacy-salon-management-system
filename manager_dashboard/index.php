<?php
session_start();

// If not logged in → redirect to home
if (!isset($_SESSION['user_id'])) {
    header("Location: ../Home/index.php");
    exit();
}

// If not a manager → block access
if ($_SESSION['role'] != 'manager') {
    echo "Access denied!";
    exit();
}

// Get user info
$user_name = $_SESSION['name'];
?>


<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Manager Dashboard</title>

  <!-- FONT AWESOME ICONS -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">

  <link rel="stylesheet" href="style.css" />
</head>
<body>

<div class="dashboard">

  <!-- SIDEBAR -->
  <aside class="sidebar">

    <div class="logo">
      <img src="img/salon_logo.png" alt="Logo">
    </div>

    <ul class="menu">

  <li class="menu-item active" data-page="dashboard">
    <i class="fas fa-chart-line"></i>
    <span>Dashboard</span>
  </li>

  <li class="menu-item" data-page="staff">
    <i class="fas fa-user-tie"></i>
    <span>Staff Management</span>
  </li>

  <li class="menu-item" data-page="services">
    <i class="fas fa-scissors"></i>
    <span>Services</span>
  </li>

  <li class="menu-item" data-page="appointments">
    <i class="fas fa-calendar-check"></i>
    <span>Appointments</span>
  </li>

  <li class="menu-item" data-page="queue">
    <i class="fas fa-users"></i>
    <span>Queue</span>
  </li>

  <li class="menu-item" data-page="schedule">
    <i class="fas fa-clock"></i>
    <span>Staff Schedule</span>
  </li>

  <li class="menu-item" data-page="payments">
    <i class="fas fa-credit-card"></i>
    <span>Payments</span>
  </li>

  <li class="menu-item" data-page="reports">
    <i class="fas fa-chart-pie"></i>
    <span>Reports</span>
  </li>

</ul>
      
      <div class="bottom-menu">
      
        <div class="menu-item" data-page="settings">
          <i class="fas fa-cog"></i>
          <span>Settings</span>
        </div>
      
        <div class="menu-item logout" onclick="window.location.href='../Logout/logout.php'">
          <i class="fas fa-sign-out-alt"></i>
          <span>Logout</span>
        </div>
      
      </div>

  </aside>

  <!-- RIGHT CONTENT -->
  <main class="content">

    <div class="top-bar">
        <div class="user-info">
          <i class="fas fa-user-circle"></i>
          <span>ADMIN( <?php echo htmlspecialchars($user_name); ?> )</span>
        </div>
      </div>

    <div id="content-area">
      <h1>Welcome Manager</h1>
      <p>This is your dashboard. Updates will appear here.</p>
    </div>

  </main>

</div>
<script src="https://widget.cloudinary.com/v2.0/global/all.js"></script>
<script src="script.js"></script>
</body>
</html>