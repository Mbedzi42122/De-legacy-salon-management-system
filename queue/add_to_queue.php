<?php
session_start();
include("../API/db_connect.php");

// Must be logged in as customer
if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'customer') {
    echo json_encode(['success' => false, 'message' => 'Not authorized.']);
    exit();
}

$user_id    = intval($_SESSION['user_id']);
$name       = $_SESSION['name']; // Use name from session, not POST
$service_id = !empty($_POST['service_id']) ? intval($_POST['service_id']) : null;

// Prevent duplicate — don't let same customer join twice while still active
$check = $conn->prepare("
    SELECT queue_id FROM queue 
    WHERE user_id = ? AND status IN ('waiting', 'serving')
");
$check->bind_param("i", $user_id);
$check->execute();
$check->store_result();

if ($check->num_rows > 0) {
    $check->close();
    echo json_encode(['success' => false, 'message' => 'You are already in the queue.']);
    exit();
}
$check->close();

// Insert into queue
if ($service_id !== null) {
    $stmt = $conn->prepare("INSERT INTO queue (customer_name, user_id, service_id) VALUES (?, ?, ?)");
    $stmt->bind_param("sii", $name, $user_id, $service_id);
} else {
    $stmt = $conn->prepare("INSERT INTO queue (customer_name, user_id) VALUES (?, ?)");
    $stmt->bind_param("si", $name, $user_id);
}

if ($stmt->execute()) {
    $new_id = $stmt->insert_id;

    // Position
    $pos_query = $conn->prepare("
        SELECT COUNT(*) as position FROM queue
        WHERE status IN ('waiting','serving')
        AND created_at <= (SELECT created_at FROM queue WHERE queue_id = ?)
    ");
    $pos_query->bind_param("i", $new_id);
    $pos_query->execute();
    $position = $pos_query->get_result()->fetch_assoc()['position'];

    // Estimated wait
    $wait_query = $conn->prepare("
        SELECT COALESCE(SUM(COALESCE(s.duration, 20)), 0) as total_wait
        FROM queue q
        LEFT JOIN services s ON q.service_id = s.service_id
        WHERE q.status = 'waiting'
        AND q.created_at < (SELECT created_at FROM queue WHERE queue_id = ?)
    ");
    $wait_query->bind_param("i", $new_id);
    $wait_query->execute();
    $wait_minutes = $wait_query->get_result()->fetch_assoc()['total_wait'];

    echo json_encode([
        'success'      => true,
        'queue_id'     => $new_id,
        'position'     => $position,
        'wait_minutes' => $wait_minutes,
        'name'         => $name
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>