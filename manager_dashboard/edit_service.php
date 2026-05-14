<?php
include("../API/db_connect.php");

// Get POST data
$service_id = intval($_POST['service_id']);
$name = $_POST['service_name'];
$description = $_POST['description'];
$price = floatval($_POST['price']);
$duration = intval($_POST['duration']);

$stmt = $conn->prepare("UPDATE services SET service_name=?, description=?, price=?, duration=? WHERE service_id=?");
$stmt->bind_param("ssdii", $name, $description, $price, $duration, $service_id);

if ($stmt->execute()) {
    echo "success";
} else {
    echo "error: " . $stmt->error;
}

$stmt->close();
$conn->close();
?>