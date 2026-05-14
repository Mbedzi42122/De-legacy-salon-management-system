<?php
session_start();
include("../API/db_connect.php");

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'manager') {
    echo json_encode([]); exit();
}

// ── PENDING: completed appointments not yet paid ──
$pending_appointments = $conn->query("
    SELECT
        'appointment'            AS source_type,
        a.appointment_id         AS source_id,
        u.name                   AS customer_name,
        a.appointment_date       AS service_date,
        a.appointment_time       AS service_time,
        COALESCE(SUM(s.price),0) AS amount,
        GROUP_CONCAT(s.service_name SEPARATOR ', ') AS services,
        st.name                  AS staff_name
    FROM appointments a
    JOIN users u   ON a.customer_id   = u.user_id
    JOIN staff st  ON a.staff_id      = st.staff_id
    JOIN appointment_services aps ON a.appointment_id = aps.appointment_id
    JOIN services s ON aps.service_id = s.service_id
    WHERE a.status = 'completed'
    AND a.appointment_id NOT IN (SELECT appointment_id FROM payments WHERE appointment_id IS NOT NULL)
    GROUP BY a.appointment_id
");

$pending_queue = $conn->query("
    SELECT
        'queue'              AS source_type,
        q.queue_id           AS source_id,
        q.customer_name,
        DATE(q.completed_at) AS service_date,
        TIME(q.completed_at) AS service_time,
        COALESCE(s.price,0)  AS amount,
        COALESCE(s.service_name,'Walk-in') AS services,
        NULL                 AS staff_name
    FROM queue q
    LEFT JOIN services s ON q.service_id = s.service_id
    WHERE q.status = 'completed'
    AND q.queue_id NOT IN (SELECT queue_id FROM payments WHERE queue_id IS NOT NULL)
");

$pending = [];
while ($row = $pending_appointments->fetch_assoc()) $pending[] = $row;
while ($row = $pending_queue->fetch_assoc())        $pending[] = $row;

// ── PAID PAYMENTS ──
$paid_result = $conn->query("
    SELECT
        p.payment_id,
        p.source_type,
        p.customer_name,
        p.amount,
        p.payment_method,
        p.paid_at,
        p.notes
    FROM payments p
    ORDER BY p.paid_at DESC
    LIMIT 100
");

$paid = [];
while ($row = $paid_result->fetch_assoc()) $paid[] = $row;

// ── DAILY SUMMARY ──
$today = date('Y-m-d');
$summary = $conn->query("
    SELECT
        COUNT(*) AS total_transactions,
        COALESCE(SUM(amount), 0) AS total_earned,
        COALESCE(SUM(CASE WHEN payment_method='Cash' THEN amount END), 0) AS cash_total,
        COALESCE(SUM(CASE WHEN payment_method='Card' THEN amount END), 0) AS card_total,
        COALESCE(SUM(CASE WHEN payment_method='EFT'  THEN amount END), 0) AS eft_total
    FROM payments
    WHERE DATE(paid_at) = '$today'
")->fetch_assoc();

echo json_encode([
    'pending' => $pending,
    'paid'    => $paid,
    'summary' => $summary
]);

$conn->close();
?>