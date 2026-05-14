<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'staff') {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$queue_id = intval($_POST['queue_id'] ?? 0);
$action = $_POST['action'] ?? '';
$staff_id = isset($_POST['staff_id']) ? intval($_POST['staff_id']) : 0;

// Get staff_id from session if not provided
if (!$staff_id) {
    $staff_id = $_SESSION['staff_id'] ?? null;
    if (!$staff_id) {
        $user_id = $_SESSION['user_id'];
        $staff_query = $conn->query("SELECT staff_id FROM staff WHERE user_id = $user_id");
        if ($staff_query && $staff_query->num_rows > 0) {
            $staff_row = $staff_query->fetch_assoc();
            $staff_id = $staff_row['staff_id'];
        }
    }
}

if (!$queue_id || !in_array($action, ['serve', 'complete'])) {
    echo json_encode(['success' => false, 'message' => 'Invalid request.']);
    exit();
}

// Verify this queue entry belongs to the staff member
$verify = $conn->prepare("SELECT queue_id, staff_id FROM queue WHERE queue_id = ?");
$verify->bind_param("i", $queue_id);
$verify->execute();
$result = $verify->get_result();
$queue_entry = $result->fetch_assoc();

if (!$queue_entry) {
    echo json_encode(['success' => false, 'message' => 'Queue entry not found']);
    $verify->close();
    $conn->close();
    exit();
}

if ($queue_entry['staff_id'] != $staff_id) {
    echo json_encode(['success' => false, 'message' => 'This queue entry is not assigned to you']);
    $verify->close();
    $conn->close();
    exit();
}
$verify->close();

if ($action === 'serve') {
    $stmt = $conn->prepare("UPDATE queue SET status='serving', started_at=NOW() WHERE queue_id=? AND status='waiting'");
    $stmt->bind_param("i", $queue_id);
} else {
    $stmt = $conn->prepare("UPDATE queue SET status='completed', completed_at=NOW() WHERE queue_id=? AND status='serving'");
    $stmt->bind_param("i", $queue_id);
}

$stmt->execute();
$success = $stmt->affected_rows > 0;

echo json_encode(['success' => $success]);
$stmt->close();
$conn->close();
?>