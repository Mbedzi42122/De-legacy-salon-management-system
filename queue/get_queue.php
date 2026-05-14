<?php
include("../API/db_connect.php");

$filter = $_GET['filter'] ?? 'active'; // active | all | completed

if ($filter === 'completed') {
    $where = "WHERE q.status = 'completed'";
} elseif ($filter === 'all') {
    $where = "";
} else {
    $where = "WHERE q.status IN ('waiting', 'serving')";
}

$result = $conn->query("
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
    $where
    ORDER BY q.created_at ASC
");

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

echo json_encode($queue);
$conn->close();
?>