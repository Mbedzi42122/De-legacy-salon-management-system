<?php
include("../API/db_connect.php");

$service_id = intval($_POST['service_id']);

$stmt = $conn->prepare("DELETE FROM services WHERE service_id=?");
$stmt->bind_param("i", $service_id);

if ($stmt->execute()) {
    echo "success";
} else {
    echo "error: " . $stmt->error;
}

$stmt->close();
$conn->close();
?>