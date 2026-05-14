<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'manager') {
    echo json_encode(['success' => false]); exit();
}

$id = intval($_POST['schedule_id'] ?? 0);
if (!$id) { echo json_encode(['success' => false]); exit(); }

$stmt = $conn->prepare("DELETE FROM staff_schedule WHERE schedule_id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();

echo json_encode(['success' => $stmt->affected_rows > 0]);
$conn->close();
?>