<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'staff') {
    echo json_encode([]);
    exit();
}

$result = $conn->query("SELECT service_id, service_name, duration, price FROM services ORDER BY service_name");
$services = [];

while ($row = $result->fetch_assoc()) {
    $services[] = $row;
}

header('Content-Type: application/json');
echo json_encode($services);
$conn->close();
?>