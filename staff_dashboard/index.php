<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id'])) {
    header("Location: ../Home/index.php"); exit();
}
if ($_SESSION['role'] !== 'staff') {
    echo "Access denied!"; exit();
}

// Redirect if must change password
$pw_check = $conn->prepare("SELECT must_change_password FROM users WHERE user_id = ?");
$pw_check->bind_param("i", $_SESSION['user_id']);
$pw_check->execute();
$pw_row = $pw_check->get_result()->fetch_assoc();
if ($pw_row['must_change_password'] == 1) {
    header("Location: change_password.php"); exit();
}

$user_name = $_SESSION['name'];
$user_id   = $_SESSION['user_id'];

// Get staff profile linked to user
$staff_row = $conn->prepare("SELECT staff_id FROM staff WHERE user_id = ?");
$staff_row->bind_param("i", $user_id);
$staff_row->execute();
$staff = $staff_row->get_result()->fetch_assoc();
$staff_id = $staff ? $staff['staff_id'] : 0;
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Staff Dashboard — De Legacies</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <link rel="stylesheet" href="style.css">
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
      <li class="menu-item" data-page="appointments">
        <i class="fas fa-calendar-check"></i>
        <span>My Appointments</span>
      </li>
      <li class="menu-item" data-page="queue">
        <i class="fas fa-users"></i>
        <span>Queue</span>
      </li>
      <li class="menu-item" data-page="payments">
        <i class="fas fa-credit-card"></i>
        <span>Payments</span>
      </li>
      <li class="menu-item" data-page="services">
        <i class="fas fa-scissors"></i>
        <span>My Services</span>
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

  <!-- CONTENT -->
  <main class="content">
    <div class="top-bar">
      <div class="user-info">
        <i class="fas fa-user-circle"></i>
        <span><?php echo htmlspecialchars($user_name); ?></span>
      </div>
    </div>

    <div id="content-area">
      <h1>Welcome, <?php echo htmlspecialchars($user_name); ?></h1>
      <p>Your staff dashboard. Manage your appointments, queue, and services.</p>
    </div>
  </main>

</div>

<script>
  const STAFF_ID = <?php echo $staff_id; ?>;
</script>
<script src="script.js"></script>
</body>
</html>