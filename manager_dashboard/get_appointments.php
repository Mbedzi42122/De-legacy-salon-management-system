<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'manager') {
    echo json_encode([]);
    exit();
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
        s.name AS staff_name,
        s.role AS staff_role,
        GROUP_CONCAT(sv.service_name ORDER BY sv.service_name SEPARATOR ', ') AS services
    FROM appointments a
    JOIN users u  ON a.customer_id = u.user_id
    JOIN staff s  ON a.staff_id    = s.staff_id
    JOIN appointment_services aps ON a.appointment_id = aps.appointment_id
    JOIN services sv ON aps.service_id = sv.service_id
    GROUP BY a.appointment_id
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
");

$appointments = [];
while ($row = $result->fetch_assoc()) $appointments[] = $row;

echo json_encode($appointments);
$conn->close();
?>