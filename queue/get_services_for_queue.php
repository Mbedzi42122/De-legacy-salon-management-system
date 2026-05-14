<?php
include("../API/db_connect.php");
$result = $conn->query("SELECT id, service_name, duration FROM services ORDER BY service_name ASC");
$services = [];
while ($row = $result->fetch_assoc()) $services[] = $row;
header('Content-Type: application/json');
echo json_encode($services);
?>