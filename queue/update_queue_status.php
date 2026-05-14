<?php
include("../API/db_connect.php");

$queue_id = intval($_POST['queue_id'] ?? 0);
$action   = $_POST['action'] ?? '';

if (!$queue_id || !in_array($action, ['serve', 'complete'])) {
    echo json_encode(['success' => false, 'message' => 'Invalid request.']);
    exit();
}

if ($action === 'serve') {
    $stmt = $conn->prepare("UPDATE queue SET status='serving', started_at=NOW() WHERE queue_id=? AND status='waiting'");
    $stmt->bind_param("i", $queue_id);
} else {
    $stmt = $conn->prepare("UPDATE queue SET status='completed', completed_at=NOW() WHERE queue_id=? AND status='serving'");
    $stmt->bind_param("i", $queue_id);
}

$stmt->execute();
echo json_encode(['success' => $stmt->affected_rows > 0]);
$stmt->close();
$conn->close();
?>