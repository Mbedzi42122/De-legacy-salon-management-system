<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'manager') {
    echo json_encode([]); exit();
}

$staff_id = intval($_GET['staff_id'] ?? 0);
if (!$staff_id) { echo json_encode([]); exit(); }

$stmt = $conn->prepare("
    SELECT * FROM staff_schedule
    WHERE staff_id = ?
    ORDER BY day_of_week ASC, specific_date ASC, start_time ASC
");
$stmt->bind_param("i", $staff_id);
$stmt->execute();
$result = $stmt->get_result();

$schedule = [];
while ($row = $result->fetch_assoc()) $schedule[] = $row;

echo json_encode($schedule);
$conn->close();
?>