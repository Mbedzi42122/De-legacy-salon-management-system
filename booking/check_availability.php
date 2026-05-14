<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id'])) { echo json_encode([]); exit(); }

$staff_id = intval($_GET['staff_id'] ?? 0);
$date     = $_GET['date'] ?? '';

if (!$staff_id || !$date) { echo json_encode([]); exit(); }

$date_obj = new DateTime($date);
$dow      = (int)$date_obj->format('w'); // 0=Sun ... 6=Sat

// 1. Slots already booked by appointments
$stmt = $conn->prepare("
    SELECT appointment_time FROM appointments
    WHERE staff_id = ? AND appointment_date = ? AND status NOT IN ('cancelled')
");
$stmt->bind_param("is", $staff_id, $date);
$stmt->execute();
$result = $stmt->get_result();
$booked = [];
while ($row = $result->fetch_assoc()) $booked[] = substr($row['appointment_time'], 0, 5);

// 2. Check if staff is off on this specific date
$off_check = $conn->prepare("
    SELECT schedule_id FROM staff_schedule
    WHERE staff_id = ? AND type = 'off' AND specific_date = ?
");
$off_check->bind_param("is", $staff_id, $date);
$off_check->execute();
$off_check->store_result();
if ($off_check->num_rows > 0) {
    // Staff is off all day — block ALL slots
    echo json_encode(['day_off' => true, 'booked' => [], 'break_slots' => []]);
    exit();
}

// 3. Get working hours for this day of week
$work_check = $conn->prepare("
    SELECT start_time, end_time FROM staff_schedule
    WHERE staff_id = ? AND type = 'work' AND day_of_week = ?
");
$work_check->bind_param("ii", $staff_id, $dow);
$work_check->execute();
$work_result = $work_check->get_result()->fetch_assoc();

// 4. Get break times for this day of week
$break_check = $conn->prepare("
    SELECT start_time, end_time FROM staff_schedule
    WHERE staff_id = ? AND type = 'break' AND day_of_week = ?
");
$break_check->bind_param("ii", $staff_id, $dow);
$break_check->execute();
$breaks = [];
$break_res = $break_check->get_result();
while ($row = $break_res->fetch_assoc()) $breaks[] = $row;

// Build all 30-min slots from 08:00–17:30
$all_slots = [];
for ($h = 8; $h < 18; $h++) {
    $all_slots[] = sprintf('%02d:00', $h);
    $all_slots[] = sprintf('%02d:30', $h);
}

$outside_hours = [];
$break_slots   = [];

foreach ($all_slots as $slot) {
    $slot_mins = (int)substr($slot,0,2)*60 + (int)substr($slot,3,2);

    // Outside working hours
    if ($work_result) {
        $work_start = (int)substr($work_result['start_time'],0,2)*60 + (int)substr($work_result['start_time'],3,2);
        $work_end   = (int)substr($work_result['end_time'],0,2)*60   + (int)substr($work_result['end_time'],3,2);
        if ($slot_mins < $work_start || $slot_mins >= $work_end) {
            $outside_hours[] = $slot;
        }
    } else {
        // No work schedule set — treat as unavailable
        $outside_hours[] = $slot;
    }

    // During a break
    foreach ($breaks as $brk) {
        $brk_start = (int)substr($brk['start_time'],0,2)*60 + (int)substr($brk['start_time'],3,2);
        $brk_end   = (int)substr($brk['end_time'],0,2)*60   + (int)substr($brk['end_time'],3,2);
        if ($slot_mins >= $brk_start && $slot_mins < $brk_end) {
            $break_slots[] = $slot;
        }
    }
}

echo json_encode([
    'day_off'       => false,
    'booked'        => $booked,
    'outside_hours' => array_unique($outside_hours),
    'break_slots'   => array_unique($break_slots)
]);

$conn->close();
?>