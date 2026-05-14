<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'staff') {
    echo json_encode(['success' => false]); exit();
}

$user_id = intval($_SESSION['user_id']);
$current = $_POST['current']      ?? '';
$new_pw  = $_POST['new_password'] ?? '';

if (empty($current) || empty($new_pw)) {
    echo json_encode(['success' => false, 'message' => 'All fields required.']); exit();
}
if (strlen($new_pw) < 6) {
    echo json_encode(['success' => false, 'message' => 'Password too short.']); exit();
}

// Verify current password
$stmt = $conn->prepare("SELECT password FROM users WHERE user_id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();

if (!$row || !password_verify($current, $row['password'])) {
    echo json_encode(['success' => false, 'message' => 'Current password is incorrect.']); exit();
}

$hashed = password_hash($new_pw, PASSWORD_DEFAULT);
$update = $conn->prepare("UPDATE users SET password = ? WHERE user_id = ?");
$update->bind_param("si", $hashed, $user_id);
$update->execute();

echo json_encode(['success' => true]);
$conn->close();
?>