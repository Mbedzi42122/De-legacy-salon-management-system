<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'manager') {
    echo json_encode(['success' => false, 'message' => 'Not authorized.']);
    exit();
}

$name  = trim($_POST['name']  ?? '');
$email = trim($_POST['email'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$role  = trim($_POST['role']  ?? '');
$image = trim($_POST['image'] ?? '');

if (!$name || !$email || !$phone || !$role || !$image) {
    echo json_encode(['success' => false, 'message' => 'All fields are required.']);
    exit();
}

// Check email not already in users table
$check = $conn->prepare("SELECT user_id FROM users WHERE email = ?");
$check->bind_param("s", $email);
$check->execute();
$check->store_result();
if ($check->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'A user with this email already exists.']);
    $check->close();
    exit();
}
$check->close();

// Generate secure random password
$plain_password  = bin2hex(random_bytes(5)); // e.g. "a3f9c2b1d4"
$hashed_password = password_hash($plain_password, PASSWORD_DEFAULT);
$user_role       = 'staff';

// 1. Insert into users table
// Change this line in add_staff.php:
$user_stmt = $conn->prepare("
    INSERT INTO users (name, email, password, role, must_change_password)
    VALUES (?, ?, ?, ?, 1)
");
$user_stmt->bind_param("ssss", $name, $email, $hashed_password, $user_role);

if (!$user_stmt->execute()) {
    echo json_encode(['success' => false, 'message' => 'Error creating user account: ' . $user_stmt->error]);
    exit();
}

$user_id = $user_stmt->insert_id;
$user_stmt->close();

// 2. Insert into staff table, linked to user_id
$staff_stmt = $conn->prepare("
    INSERT INTO staff (user_id, name, email, phone, role, image)
    VALUES (?, ?, ?, ?, ?, ?)
");
$staff_stmt->bind_param("isssss", $user_id, $name, $email, $phone, $role, $image);

if (!$staff_stmt->execute()) {
    // Rollback user if staff insert fails
    $conn->query("DELETE FROM users WHERE user_id = $user_id");
    echo json_encode(['success' => false, 'message' => 'Error creating staff profile: ' . $staff_stmt->error]);
    exit();
}

$staff_stmt->close();
$conn->close();

echo json_encode([
    'success'   => true,
    'password'  => $plain_password,
    'name'      => $name,
    'email'     => $email
]);
?>