<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'manager') {
    echo json_encode([]); exit();
}

$date = $_GET['date'] ?? date('Y-m-d');
$date = $conn->real_escape_string($date);

// ── SUMMARY STATS ──────────────────────────────────

// Customers served from queue (completed)
$queue_served = $conn->query("
    SELECT COUNT(*) as total FROM queue
    WHERE status = 'completed'
    AND DATE(completed_at) = '$date'
")->fetch_assoc()['total'];

// Customers served from appointments (completed)
$appt_served = $conn->query("
    SELECT COUNT(*) as total FROM appointments
    WHERE status = 'completed'
    AND appointment_date = '$date'
")->fetch_assoc()['total'];

// Total income for the day (paid only)
$income_row = $conn->query("
    SELECT
        COALESCE(SUM(amount), 0) AS total,
        COALESCE(SUM(CASE WHEN payment_method='Cash' THEN amount END), 0) AS cash,
        COALESCE(SUM(CASE WHEN payment_method='Card' THEN amount END), 0) AS card,
        COALESCE(SUM(CASE WHEN payment_method='EFT'  THEN amount END), 0) AS eft,
        COUNT(*) AS tx_count
    FROM payments
    WHERE DATE(paid_at) = '$date'
")->fetch_assoc();

// Active queue right now
$queue_active = $conn->query("
    SELECT COUNT(*) as total FROM queue
    WHERE status IN ('waiting','serving')
")->fetch_assoc()['total'];

// ── APPOINTMENTS FOR DATE ──────────────────────────
$appt_result = $conn->query("
    SELECT
        a.appointment_id,
        a.appointment_time,
        a.status,
        u.name AS customer_name,
        s.name AS staff_name,
        GROUP_CONCAT(sv.service_name SEPARATOR ', ') AS services,
        COALESCE(SUM(sv.price), 0) AS total_price
    FROM appointments a
    JOIN users u   ON a.customer_id = u.user_id
    JOIN staff s   ON a.staff_id    = s.staff_id
    JOIN appointment_services aps ON a.appointment_id = aps.appointment_id
    JOIN services sv ON aps.service_id = sv.service_id
    WHERE a.appointment_date = '$date'
    GROUP BY a.appointment_id
    ORDER BY a.appointment_time ASC
");
$appointments = [];
while ($row = $appt_result->fetch_assoc()) $appointments[] = $row;

// ── LIVE QUEUE ─────────────────────────────────────
$queue_result = $conn->query("
    SELECT
        q.queue_id,
        q.customer_name,
        q.status,
        q.created_at,
        s.service_name,
        COALESCE(s.price, 0) AS price
    FROM queue q
    LEFT JOIN services s ON q.service_id = s.service_id
    WHERE q.status IN ('waiting','serving')
    ORDER BY q.created_at ASC
");
$live_queue = [];
while ($row = $queue_result->fetch_assoc()) $live_queue[] = $row;

// ── PAYMENTS FOR DATE ──────────────────────────────
$pay_result = $conn->query("
    SELECT
        p.payment_id,
        p.customer_name,
        p.amount,
        p.payment_method,
        p.source_type,
        p.paid_at,
        p.notes
    FROM payments p
    WHERE DATE(p.paid_at) = '$date'
    ORDER BY p.paid_at DESC
");
$payments = [];
while ($row = $pay_result->fetch_assoc()) $payments[] = $row;

// ── TOP SERVICES (last 30 days) ────────────────────
$top_services = $conn->query("
    SELECT sv.service_name, COUNT(*) AS count,
           SUM(sv.price) AS revenue
    FROM appointment_services aps
    JOIN services sv ON aps.service_id = sv.service_id
    JOIN appointments a ON aps.appointment_id = a.appointment_id
    WHERE a.status = 'completed'
    AND a.appointment_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
    GROUP BY sv.service_id
    ORDER BY count DESC
    LIMIT 5
");
$top_svc = [];
while ($row = $top_services->fetch_assoc()) $top_svc[] = $row;

echo json_encode([
    'date'         => $date,
    'summary'      => [
        'queue_served'  => $queue_served,
        'appt_served'   => $appt_served,
        'total_served'  => $queue_served + $appt_served,
        'total_income'  => $income_row['total'],
        'cash'          => $income_row['cash'],
        'card'          => $income_row['card'],
        'eft'           => $income_row['eft'],
        'tx_count'      => $income_row['tx_count'],
        'queue_active'  => $queue_active,
    ],
    'appointments' => $appointments,
    'live_queue'   => $live_queue,
    'payments'     => $payments,
    'top_services' => $top_svc,
]);

$conn->close();
?>