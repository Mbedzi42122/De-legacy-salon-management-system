<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'staff') {
    header("Location: ../Home/index.php"); exit();
}

$error   = '';
$user_id = $_SESSION['user_id'];

if (isset($_POST['change'])) {
    $new_pass     = $_POST['new_password'];
    $confirm_pass = $_POST['confirm_password'];

    if (empty($new_pass) || empty($confirm_pass)) {
        $error = 'Both fields are required.';
    } elseif (strlen($new_pass) < 6) {
        $error = 'Password must be at least 6 characters.';
    } elseif ($new_pass !== $confirm_pass) {
        $error = 'Passwords do not match.';
    } else {
        $hashed = password_hash($new_pass, PASSWORD_DEFAULT);
        $stmt = $conn->prepare("
            UPDATE users SET password = ?, must_change_password = 0
            WHERE user_id = ?
        ");
        $stmt->bind_param("si", $hashed, $user_id);
        $stmt->execute();
        header("Location: index.php"); exit();
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Set New Password — De Legacies</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <link rel="stylesheet" href="style.css">
</head>
<body class="change-pw-page">

<div class="cpw-card">
  <div class="cpw-logo">
    <img src="img/salon_logo.png" alt="Logo">
  </div>
  <h1>Set Your Password</h1>
  <p>Welcome, <strong><?php echo htmlspecialchars($_SESSION['name']); ?></strong>! Please set a new password before continuing.</p>

  <?php if ($error): ?>
    <div class="cpw-error"><i class="fas fa-exclamation-circle"></i> <?php echo $error; ?></div>
  <?php endif; ?>

  <form method="POST">
    <div class="cpw-group">
      <label><i class="fas fa-lock"></i> New Password</label>
      <input type="password" name="new_password" placeholder="Minimum 6 characters" required>
    </div>
    <div class="cpw-group">
      <label><i class="fas fa-lock"></i> Confirm Password</label>
      <input type="password" name="confirm_password" placeholder="Repeat your new password" required>
    </div>
    <button type="submit" name="change" class="cpw-btn">
      <i class="fas fa-check"></i> Set Password & Continue
    </button>
  </form>
</div>

</body>
</html>