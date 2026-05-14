<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not authorized.']);
    exit();
}

$appointment_id = intval($_POST['appointment_id'] ?? 0);
$customer_id    = intval($_SESSION['user_id']);

if (!$appointment_id) {
    echo json_encode(['success' => false, 'message' => 'Invalid booking.']);
    exit();
}

// Only cancel own bookings, only if pending or confirmed
$stmt = $conn->prepare("
    UPDATE appointments 
    SET status = 'cancelled' 
    WHERE appointment_id = ? 
    AND customer_id = ? 
    AND status IN ('pending', 'confirmed')
");
$stmt->bind_param("ii", $appointment_id, $customer_id);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => 'Could not cancel. Booking may already be cancelled or completed.']);
}

$stmt->close();
$conn->close();
?>