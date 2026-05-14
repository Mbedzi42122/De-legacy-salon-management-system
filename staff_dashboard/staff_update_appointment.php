<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'staff') {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$id = intval($_POST['appointment_id'] ?? 0);
$status = $_POST['status'] ?? '';

$allowed = ['pending', 'confirmed', 'completed', 'cancelled'];
if (!$id || !in_array($status, $allowed)) {
    echo json_encode(['success' => false, 'message' => 'Invalid request.']);
    exit();
}

// Get staff_id from session
$staff_id = $_SESSION['staff_id'] ?? null;
if (!$staff_id) {
    $user_id = $_SESSION['user_id'];
    $staff_query = $conn->query("SELECT staff_id FROM staff WHERE user_id = $user_id");
    if ($staff_query && $staff_query->num_rows > 0) {
        $staff_row = $staff_query->fetch_assoc();
        $staff_id = $staff_row['staff_id'];
    }
}

// Verify this appointment belongs to the staff member
$verify = $conn->prepare("SELECT appointment_id FROM appointments WHERE appointment_id = ? AND staff_id = ?");
$verify->bind_param("ii", $id, $staff_id);
$verify->execute();
$verify_result = $verify->get_result();

if ($verify_result->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'You can only update your own appointments']);
    $verify->close();
    $conn->close();
    exit();
}
$verify->close();

$stmt = $conn->prepare("UPDATE appointments SET status = ? WHERE appointment_id = ? AND staff_id = ?");
$stmt->bind_param("sii", $status, $id, $staff_id);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Appointment updated successfully']);
} else {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>