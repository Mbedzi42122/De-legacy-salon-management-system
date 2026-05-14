<?php
include("../API/db_connect.php");

$id = intval($_POST['id']);

$stmt = $conn->prepare("DELETE FROM staff WHERE staff_id=?");
$stmt->bind_param("i", $id);

echo $stmt->execute() ? "success" : "error: " . $stmt->error;

$stmt->close();
$conn->close();
?>