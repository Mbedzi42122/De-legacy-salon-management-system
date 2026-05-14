<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'customer') {
    echo json_encode(['success' => false, 'message' => 'Not authorized.']);
    exit();
}

$data        = json_decode(file_get_contents('php://input'), true);
$customer_id = intval($_SESSION['user_id']);
$staff_id    = intval($data['staff_id']   ?? 0);
$date        = $data['date']  ?? '';
$time        = $data['time']  ?? '';
$notes       = trim($data['notes'] ?? '');
$service_ids = array_map('intval', $data['service_ids'] ?? []);

// Validate
if (!$staff_id || !$date || !$time || empty($service_ids)) {
    echo json_encode(['success' => false, 'message' => 'Missing required fields.']);
    exit();
}

// Check date not in past
if ($date < date('Y-m-d')) {
    echo json_encode(['success' => false, 'message' => 'Cannot book a past date.']);
    exit();
}

// Check for double booking
$check = $conn->prepare("
    SELECT appointment_id FROM appointments
    WHERE staff_id = ? AND appointment_date = ? AND appointment_time = ?
    AND status NOT IN ('cancelled')
");
$check->bind_param("iss", $staff_id, $date, $time);
$check->execute();
$check->store_result();

if ($check->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'That slot is already booked. Please choose another time.']);
    $check->close();
    exit();
}
$check->close();

// Insert appointment
$stmt = $conn->prepare("
    INSERT INTO appointments (customer_id, staff_id, appointment_date, appointment_time, notes)
    VALUES (?, ?, ?, ?, ?)
");
$stmt->bind_param("iisss", $customer_id, $staff_id, $date, $time, $notes);

if (!$stmt->execute()) {
    echo json_encode(['success' => false, 'message' => 'Error creating appointment: ' . $stmt->error]);
    exit();
}

$appointment_id = $stmt->insert_id;
$stmt->close();

// Insert services
$svc_stmt = $conn->prepare("INSERT INTO appointment_services (appointment_id, service_id) VALUES (?, ?)");
foreach ($service_ids as $service_id) {
    $svc_stmt->bind_param("ii", $appointment_id, $service_id);
    $svc_stmt->execute();
}
$svc_stmt->close();

echo json_encode(['success' => true, 'appointment_id' => $appointment_id]);
$conn->close();
?>