<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'staff') {
    echo json_encode([]);
    exit();
}

// Get staff_id from session or from staff table
$staff_id = $_SESSION['staff_id'] ?? null;

if (!$staff_id) {
    $user_id = $_SESSION['user_id'];
    $staff_query = $conn->query("SELECT staff_id FROM staff WHERE user_id = $user_id");
    if ($staff_query && $staff_query->num_rows > 0) {
        $staff_row = $staff_query->fetch_assoc();
        $staff_id = $staff_row['staff_id'];
    } else {
        echo json_encode(['error' => 'Staff record not found']);
        exit();
    }
}

$result = $conn->query("
    SELECT
        a.appointment_id,
        a.appointment_date,
        a.appointment_time,
        a.status,
        a.notes,
        a.created_at,
        u.name AS customer_name,
        st.name AS staff_name,
        st.role AS staff_role,
        GROUP_CONCAT(sv.service_name ORDER BY sv.service_name SEPARATOR ', ') AS services,
        SUM(sv.price) AS total_price
    FROM appointments a
    JOIN users u ON a.customer_id = u.user_id
    JOIN staff st ON a.staff_id = st.staff_id
    JOIN appointment_services aps ON a.appointment_id = aps.appointment_id
    JOIN services sv ON aps.service_id = sv.service_id
    WHERE a.staff_id = $staff_id
    GROUP BY a.appointment_id
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
");

if (!$result) {
    echo json_encode(['error' => 'Database query failed: ' . $conn->error]);
    exit();
}

$appointments = [];
while ($row = $result->fetch_assoc()) {
    $appointments[] = $row;
}

header('Content-Type: application/json');
echo json_encode($appointments);
$conn->close();
?>