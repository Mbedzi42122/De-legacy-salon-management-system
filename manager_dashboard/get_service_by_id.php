<?php
include("../API/db_connect.php");

$service_id = intval($_GET['id']);
$result = $conn->query("SELECT service_id as id, service_name, description, price, duration, image FROM services WHERE service_id = $service_id");
$service = $result->fetch_assoc();

header('Content-Type: application/json');
echo json_encode($service);

$conn->close();
?>