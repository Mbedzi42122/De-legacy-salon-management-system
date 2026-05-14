<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'staff') {
    echo json_encode([]);
    exit();
}

$staff_id = $_SESSION['staff_id'] ?? null;
if (!$staff_id) {
    $user_id = $_SESSION['user_id'];
    $staff_query = $conn->query("SELECT staff_id FROM staff WHERE user_id = $user_id");
    if ($staff_query && $staff_query->num_rows > 0) {
        $staff_row = $staff_query->fetch_assoc();
        $staff_id = $staff_row['staff_id'];
    } else {
        echo json_encode(['error' => 'Staff record not found']);
        exit();
    }
}

$type = $_GET['type'] ?? 'dashboard';
$today = date('Y-m-d');

if ($type === 'dashboard') {
    // Today's appointments count
    $appt_count = $conn->query("
        SELECT COUNT(*) as count FROM appointments 
        WHERE staff_id = $staff_id AND appointment_date = '$today' AND status != 'cancelled'
    ")->fetch_assoc()['count'];
    
    // Queue active count (walk-ins assigned to this staff)
    $queue_active = $conn->query("
        SELECT COUNT(*) as count FROM queue 
        WHERE staff_id = $staff_id AND status = 'waiting'
    ")->fetch_assoc()['count'];
    
    // Completed today
    $done_today = $conn->query("
        SELECT COUNT(*) as count FROM appointments 
        WHERE staff_id = $staff_id AND appointment_date = '$today' AND status = 'completed'
    ")->fetch_assoc()['count'];
    
    // Pending payments (completed services not paid)
    $pending_payments = $conn->query("
        SELECT COUNT(*) as count FROM (
            SELECT a.appointment_id FROM appointments a
            LEFT JOIN payments p ON a.appointment_id = p.source_id AND p.source_type = 'appointment'
            WHERE a.staff_id = $staff_id AND a.status = 'completed' AND p.payment_id IS NULL
            UNION
            SELECT q.queue_id FROM queue q
            LEFT JOIN payments p ON q.queue_id = p.source_id AND p.source_type = 'queue'
            WHERE q.staff_id = $staff_id AND q.status = 'completed' AND p.payment_id IS NULL
        ) as pending
    ")->fetch_assoc()['count'];
    
    // Today's appointments
    $appointments = $conn->query("
        SELECT
            a.appointment_id,
            a.appointment_time,
            a.status,
            u.name AS customer_name,
            GROUP_CONCAT(sv.service_name SEPARATOR ', ') AS services
        FROM appointments a
        JOIN users u ON a.customer_id = u.user_id
        JOIN appointment_services aps ON a.appointment_id = aps.appointment_id
        JOIN services sv ON aps.service_id = sv.service_id
        WHERE a.staff_id = $staff_id AND a.appointment_date = '$today'
        GROUP BY a.appointment_id
        ORDER BY a.appointment_time
    ");
    
    $today_appointments = [];
    while ($row = $appointments->fetch_assoc()) {
        $today_appointments[] = $row;
    }
    
    // Queue for this staff
    $queue = $conn->query("
        SELECT queue_id, customer_name, service_name, status, created_at, position
        FROM queue
        WHERE staff_id = $staff_id
        ORDER BY created_at
    ");
    
    $staff_queue = [];
    while ($row = $queue->fetch_assoc()) {
        $staff_queue[] = $row;
    }
    
    echo json_encode([
        'appt_count' => $appt_count,
        'queue_active' => $queue_active,
        'done_today' => $done_today,
        'pending_payments' => $pending_payments,
        'appointments' => $today_appointments,
        'queue' => $staff_queue
    ]);
    
} elseif ($type === 'appointments') {
    // All future appointments for this staff
    $appointments = $conn->query("
        SELECT
            a.appointment_id,
            a.appointment_date,
            a.appointment_time,
            a.status,
            u.name AS customer_name,
            GROUP_CONCAT(sv.service_name SEPARATOR ', ') AS services,
            SUM(sv.price) AS total_price
        FROM appointments a
        JOIN users u ON a.customer_id = u.user_id
        JOIN appointment_services aps ON a.appointment_id = aps.appointment_id
        JOIN services sv ON aps.service_id = sv.service_id
        WHERE a.staff_id = $staff_id AND a.appointment_date >= CURDATE()
        GROUP BY a.appointment_id
        ORDER BY a.appointment_date, a.appointment_time
    ");
    
    $staff_appointments = [];
    while ($row = $appointments->fetch_assoc()) {
        $staff_appointments[] = $row;
    }
    
    echo json_encode($staff_appointments);
    
} elseif ($type === 'payments') {
    // Pending payments for this staff's completed services
    $pending = $conn->query("
        SELECT 'appointment' as source_type, a.appointment_id as source_id, a.appointment_date as service_date,
               u.name as customer_name, GROUP_CONCAT(sv.service_name SEPARATOR ', ') as services, SUM(sv.price) as amount
        FROM appointments a
        JOIN users u ON a.customer_id = u.user_id
        JOIN appointment_services aps ON a.appointment_id = aps.appointment_id
        JOIN services sv ON aps.service_id = sv.service_id
        LEFT JOIN payments p ON a.appointment_id = p.source_id AND p.source_type = 'appointment'
        WHERE a.staff_id = $staff_id AND a.status = 'completed' AND p.payment_id IS NULL
        GROUP BY a.appointment_id
        
        UNION
        
        SELECT 'queue' as source_type, q.queue_id as source_id, q.created_at as service_date,
               q.customer_name, q.service_name as services, q.price as amount
        FROM queue q
        LEFT JOIN payments p ON q.queue_id = p.source_id AND p.source_type = 'queue'
        WHERE q.staff_id = $staff_id AND q.status = 'completed' AND p.payment_id IS NULL
    ");
    
    $pending_payments = [];
    while ($row = $pending->fetch_assoc()) {
        $pending_payments[] = $row;
    }
    
    // Payment history
    $paid = $conn->query("
        SELECT p.*, 
               CASE 
                   WHEN p.source_type = 'appointment' THEN (SELECT u.name FROM appointments a JOIN users u ON a.customer_id = u.user_id WHERE a.appointment_id = p.source_id)
                   ELSE (SELECT customer_name FROM queue WHERE queue_id = p.source_id)
               END as customer_name
        FROM payments p
        WHERE (p.source_type = 'appointment' AND p.source_id IN (SELECT appointment_id FROM appointments WHERE staff_id = $staff_id))
           OR (p.source_type = 'queue' AND p.source_id IN (SELECT queue_id FROM queue WHERE staff_id = $staff_id))
        ORDER BY p.paid_at DESC
    ");
    
    $payment_history = [];
    while ($row = $paid->fetch_assoc()) {
        $payment_history[] = $row;
    }
    
    echo json_encode([
        'pending' => $pending_payments,
        'paid' => $payment_history
    ]);
    
} elseif ($type === 'services') {
    // Get all services (read-only for staff)
    $services = $conn->query("SELECT * FROM services ORDER BY service_name");
    $all_services = [];
    while ($row = $services->fetch_assoc()) {
        $all_services[] = $row;
    }
    echo json_encode($all_services);
}

$conn->close();
?>