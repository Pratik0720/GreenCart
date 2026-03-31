<?php
// =====================================================
// getOrders.php - Fetch Orders for Logged-in User
// Method: GET
// Query Param: user_id
// =====================================================

require_once 'cors.php';
require_once 'db.php';

$user_id = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;

if ($user_id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid user ID.']);
    exit();
}

// Fetch user orders
$stmt = $conn->prepare(
    "SELECT id, total, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC"
);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$ordersResult = $stmt->get_result();
$stmt->close();

$orders = [];

while ($order = $ordersResult->fetch_assoc()) {
    $order_id = (int)$order['id'];

    // Fetch items for this order with product names
    $itemStmt = $conn->prepare(
        "SELECT oi.quantity, p.name, p.price
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?"
    );
    $itemStmt->bind_param("i", $order_id);
    $itemStmt->execute();
    $itemsResult = $itemStmt->get_result();
    $itemStmt->close();

    $items = [];
    while ($item = $itemsResult->fetch_assoc()) {
        $items[] = [
            'name'     => $item['name'],
            'price'    => (float)$item['price'],
            'quantity' => (int)$item['quantity']
        ];
    }

    $orders[] = [
        'id'         => $order_id,
        'total'      => (float)$order['total'],
        'created_at' => $order['created_at'],
        'items'      => $items
    ];
}

echo json_encode(['success' => true, 'orders' => $orders]);

$conn->close();
?>
