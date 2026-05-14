<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['in_queue' => false]);
    exit();
}

$user_id = intval($_SESSION['user_id']);

$stmt = $conn->prepare("
    SELECT q.queue_id, q.status, s.service_name,
        (SELECT COUNT(*) FROM queue q2
         WHERE q2.status IN ('waiting','serving')
         AND q2.created_at <= q.created_at) as position,
        COALESCE(
            (SELECT SUM(COALESCE(s2.duration, 20))
             FROM queue q3
             LEFT JOIN services s2 ON q3.service_id = s2.service_id
             WHERE q3.status = 'waiting'
             AND q3.created_at < q.created_at), 0
        ) as estimated_wait
    FROM queue q
    LEFT JOIN services s ON q.service_id = s.service_id
    WHERE q.user_id = ? AND q.status IN ('waiting', 'serving')
    ORDER BY q.created_at DESC
    LIMIT 1
");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result()->fetch_assoc();

if ($result) {
    echo json_encode([
        'in_queue'      => true,
        'queue_id'      => $result['queue_id'],
        'status'        => $result['status'],
        'service_name'  => $result['service_name'] ?? 'No preference',
        'position'      => $result['position'],
        'estimated_wait'=> $result['estimated_wait']
    ]);
} else {
    echo json_encode(['in_queue' => false]);
}

$stmt->close();
$conn->close();
?>