<?php
include("../API/db_connect.php");
session_start();

$staff_id = $_SESSION['staff_id'];

$stmt = $conn->prepare("SELECT * FROM staff_schedule WHERE staff_id = ? ORDER BY day_of_week, start_time");
$stmt->bind_param("i", $staff_id);
$stmt->execute();
$result = $stmt->get_result();

$schedule = [];
while ($row = $result->fetch_assoc()) {
    $schedule[] = $row;
}

header('Content-Type: application/json');
echo json_encode($schedule);

$conn->close();
?>