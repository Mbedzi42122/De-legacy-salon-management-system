<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'staff') {
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

$staff_id = isset($_GET['staff_id']) ? intval($_GET['staff_id']) : 0;
$filter = $_GET['filter'] ?? 'active';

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

if (!$staff_id) {
    echo json_encode(['error' => 'Staff record not found']);
    exit();
}

// Build WHERE clause based on filter
if ($filter === 'completed') {
    $status_filter = "q.status = 'completed'";
} elseif ($filter === 'all') {
    $status_filter = "1=1";
} else {
    $status_filter = "q.status IN ('waiting', 'serving')";
}

// Query queue entries for this specific staff member
$query = "
    SELECT
        q.queue_id,
        q.customer_name,
        q.status,
        q.created_at,
        q.started_at,
        q.completed_at,
        s.service_name,
        COALESCE(s.duration, 20) AS duration,
        @row := @row + 1 AS position
    FROM queue q
    LEFT JOIN services s ON q.service_id = s.service_id
    CROSS JOIN (SELECT @row := 0) AS r
    WHERE q.staff_id = $staff_id AND $status_filter
    ORDER BY FIELD(q.status, 'serving', 'waiting'), q.created_at ASC
";

$result = $conn->query($query);

if (!$result) {
    echo json_encode(['error' => 'Database query failed: ' . $conn->error]);
    exit();
}

$queue = [];
while ($row = $result->fetch_assoc()) {
    $queue[] = $row;
}

// Calculate estimated wait for each waiting customer
$running_wait = 0;
foreach ($queue as &$entry) {
    if ($entry['status'] === 'serving') {
        $entry['estimated_wait'] = 0;
        $running_wait += $entry['duration'];
    } elseif ($entry['status'] === 'waiting') {
        $entry['estimated_wait'] = $running_wait;
        $running_wait += $entry['duration'];
    } else {
        $entry['estimated_wait'] = 0;
    }
}
unset($entry);

header('Content-Type: application/json');
echo json_encode($queue);
$conn->close();
?>