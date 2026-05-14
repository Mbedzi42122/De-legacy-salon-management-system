<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'manager') {
    echo json_encode(['success' => false]);
    exit();
}

$id     = intval($_POST['appointment_id'] ?? 0);
$status = $_POST['status'] ?? '';

$allowed = ['pending', 'confirmed', 'completed', 'cancelled'];
if (!$id || !in_array($status, $allowed)) {
    echo json_encode(['success' => false, 'message' => 'Invalid request.']);
    exit();
}

$stmt = $conn->prepare("UPDATE appointments SET status = ? WHERE appointment_id = ?");
$stmt->bind_param("si", $status, $id);
$stmt->execute();

echo json_encode(['success' => $stmt->affected_rows > 0]);
$stmt->close();
$conn->close();
?>