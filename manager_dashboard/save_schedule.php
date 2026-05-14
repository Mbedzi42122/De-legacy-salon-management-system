<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'manager') {
    echo json_encode(['success' => false]); exit();
}

$staff_id = intval($_POST['staff_id'] ?? 0);
$type     = $_POST['type'] ?? '';

if (!$staff_id || !in_array($type, ['work','break','off'])) {
    echo json_encode(['success' => false, 'message' => 'Invalid input.']); exit();
}

if ($type === 'off') {
    $date   = $_POST['specific_date'] ?? '';
    $reason = trim($_POST['reason'] ?? '');

    if (!$date) { echo json_encode(['success' => false, 'message' => 'Date required.']); exit(); }

    $stmt = $conn->prepare("
        INSERT INTO staff_schedule (staff_id, type, specific_date, reason)
        VALUES (?, 'off', ?, ?)
    ");
    $stmt->bind_param("iss", $staff_id, $date, $reason);
    $stmt->execute();
    echo json_encode(['success' => $stmt->affected_rows > 0]);

} else {
    // Recurring work/break — one row per day
    $days  = explode(',', $_POST['days'] ?? '');
    $start = $_POST['start_time'] ?? '';
    $end   = $_POST['end_time']   ?? '';

    if (empty($days) || !$start || !$end) {
        echo json_encode(['success' => false, 'message' => 'Missing fields.']); exit();
    }

    $stmt = $conn->prepare("
        INSERT INTO staff_schedule (staff_id, type, day_of_week, start_time, end_time)
        VALUES (?, ?, ?, ?, ?)
    ");

    $inserted = 0;
    foreach ($days as $dow) {
        $dow = intval($dow);
        $stmt->bind_param("isiss", $staff_id, $type, $dow, $start, $end);
        if ($stmt->execute()) $inserted++;
    }

    echo json_encode(['success' => $inserted > 0]);
}

$conn->close();
?>