<?php
include("../API/db_connect.php");

$result = $conn->query("SELECT * FROM staff ORDER BY created_at DESC");
$staff = [];
while ($row = $result->fetch_assoc()) {
    $staff[] = $row;
}
echo json_encode($staff);
?>