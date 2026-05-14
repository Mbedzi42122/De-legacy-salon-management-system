<?php
include("../API/db_connect.php");

$queue_id = intval($_POST['queue_id'] ?? 0);

if (!$queue_id) {
    echo json_encode(['success' => false, 'message' => 'Invalid ID.']);
    exit();
}

$stmt = $conn->prepare("DELETE FROM queue WHERE queue_id = ?");
$stmt->bind_param("i", $queue_id);
$stmt->execute();

echo json_encode(['success' => $stmt->affected_rows > 0]);
$stmt->close();
$conn->close();
?>