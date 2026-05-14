<?php
include("../API/db_connect.php");

$service_name = $_POST['service_name'];
$description = $_POST['description'];
$price = floatval($_POST['price']);
$duration = intval($_POST['duration']);
$image = $_POST['image'];

$stmt = $conn->prepare("INSERT INTO services (service_name, description, price, duration, image) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("ssdis", $service_name, $description, $price, $duration, $image);

if ($stmt->execute()) {
    echo "success";
} else {
    echo "error: " . $stmt->error;
}

$stmt->close();
$conn->close();
?>