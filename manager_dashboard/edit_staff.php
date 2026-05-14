<?php
include("../API/db_connect.php");

$id    = intval($_POST['id']);
$name  = $_POST['name'];
$email = $_POST['email'];
$phone = $_POST['phone'];
$role  = $_POST['role'];

$stmt = $conn->prepare("UPDATE staff SET name=?, email=?, phone=?, role=? WHERE staff_id=?");
$stmt->bind_param("ssssi", $name, $email, $phone, $role, $id);

echo $stmt->execute() ? "success" : "error: " . $stmt->error;

$stmt->close();
$conn->close();
?>