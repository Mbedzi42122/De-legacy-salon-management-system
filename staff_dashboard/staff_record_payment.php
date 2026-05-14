<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || ($_SESSION['role'] !== 'staff' && $_SESSION['role'] !== 'manager')) {
    echo json_encode(['success' => false, 'message' => 'Not authorized.']); 
    exit();
}

$source_type    = $_POST['source_type']    ?? '';
$source_id      = intval($_POST['source_id']      ?? 0);
$customer_name  = trim($_POST['customer_name']     ?? '');
$amount         = floatval($_POST['amount']        ?? 0);
$payment_method = $_POST['payment_method'] ?? '';
$notes          = trim($_POST['notes']             ?? '');

if (!in_array($source_type, ['appointment','queue']) || !$source_id || !$customer_name || $amount <= 0 || !in_array($payment_method, ['Cash','Card','EFT'])) {
    echo json_encode(['success' => false, 'message' => 'Invalid payment data.']); 
    exit();
}

// Prevent duplicate payment
if ($source_type === 'appointment') {
    $dup = $conn->prepare("SELECT payment_id FROM payments WHERE appointment_id = ?");
    $dup->bind_param("i", $source_id);
} else {
    $dup = $conn->prepare("SELECT payment_id FROM payments WHERE queue_id = ?");
    $dup->bind_param("i", $source_id);
}
$dup->execute(); 
$dup->store_result();
if ($dup->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'Payment already recorded.']); 
    exit();
}
$dup->close();

// Insert payment
if ($source_type === 'appointment') {
    $stmt = $conn->prepare("
        INSERT INTO payments (source_type, appointment_id, customer_name, amount, payment_method, notes)
        VALUES ('appointment', ?, ?, ?, ?, ?)
    ");
    $stmt->bind_param("isdss", $source_id, $customer_name, $amount, $payment_method, $notes);
} else {
    $stmt = $conn->prepare("
        INSERT INTO payments (source_type, queue_id, customer_name, amount, payment_method, notes)
        VALUES ('queue', ?, ?, ?, ?, ?)
    ");
    $stmt->bind_param("isdss", $source_id, $customer_name, $amount, $payment_method, $notes);
}

$stmt->execute();
echo json_encode(['success' => $stmt->affected_rows > 0]);
$stmt->close();
$conn->close();
?>