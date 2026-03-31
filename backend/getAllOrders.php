<?php
// =====================================================
// getAllOrders.php - Admin: Fetch All Orders
// Method: GET
// =====================================================

require_once 'cors.php';
require_once 'db.php';

$result = $conn->query(
    "SELECT o.id, o.total, o.created_at, o.user_id, u.name AS user_name, u.email
     FROM orders o
     JOIN users u ON o.user_id = u.id
     ORDER BY o.created_at DESC"
);

if (!$result) {
    echo json_encode(['success' => false, 'message' => 'Failed to fetch orders.']);
    exit();
}

$orders = [];

while ($order = $result->fetch_assoc()) {
    $order_id = (int)$order['id'];

    // Fetch items for each order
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
        'user_id'    => (int)$order['user_id'],
        'user_name'  => $order['user_name'],
        'email'      => $order['email'],
        'total'      => (float)$order['total'],
        'created_at' => $order['created_at'],
        'items'      => $items
    ];
}

echo json_encode(['success' => true, 'orders' => $orders]);

$conn->close();
?>
