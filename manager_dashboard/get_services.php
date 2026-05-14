<?php
include("../API/db_connect.php");

$result = $conn->query("SELECT * FROM services ORDER BY service_name");

$services = [];

while ($row = $result->fetch_assoc()) {
    // Map service_id to id for frontend consistency
    $row['id'] = $row['service_id'];
    $services[] = $row;
}

header('Content-Type: application/json');
echo json_encode($services);
?>