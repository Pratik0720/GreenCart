<?php
// =====================================================
// saveOrder.php - Place New Order API
// Method: POST
// Body: { user_id, items: [{product_id, quantity, price}] }
// =====================================================

require_once 'cors.php';
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$data    = json_decode(file_get_contents("php://input"), true);
$user_id = isset($data['user_id']) ? (int)$data['user_id'] : 0;
$items   = isset($data['items'])   ? $data['items']         : [];

if ($user_id <= 0 || empty($items)) {
    echo json_encode(['success' => false, 'message' => 'Invalid order data.']);
    exit();
}

// Verify user exists
$stmt = $conn->prepare("SELECT id FROM users WHERE id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'User not found.']);
    $stmt->close();
    exit();
}
$stmt->close();

// Calculate total from DB prices (security: don't trust frontend prices)
$total = 0;
$validItems = [];

foreach ($items as $item) {
    $product_id = (int)$item['product_id'];
    $quantity   = (int)$item['quantity'];

    if ($product_id <= 0 || $quantity <= 0) continue;

    $stmt = $conn->prepare("SELECT price FROM products WHERE id = ?");
    $stmt->bind_param("i", $product_id);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $product = $result->fetch_assoc();
        $total  += $product['price'] * $quantity;
        $validItems[] = ['product_id' => $product_id, 'quantity' => $quantity];
    }
    $stmt->close();
}

if (empty($validItems)) {
    echo json_encode(['success' => false, 'message' => 'No valid items in order.']);
    exit();
}

// Begin transaction
$conn->begin_transaction();

try {
    // Insert order
    $stmt = $conn->prepare("INSERT INTO orders (user_id, total) VALUES (?, ?)");
    $stmt->bind_param("id", $user_id, $total);
    $stmt->execute();
    $order_id = $conn->insert_id;
    $stmt->close();

    // Insert order items
    $stmt = $conn->prepare("INSERT INTO order_items (order_id, product_id, quantity) VALUES (?, ?, ?)");
    foreach ($validItems as $item) {
        $stmt->bind_param("iii", $order_id, $item['product_id'], $item['quantity']);
        $stmt->execute();
    }
    $stmt->close();

    $conn->commit();

    echo json_encode([
        'success'  => true,
        'message'  => 'Order placed successfully!',
        'order_id' => $order_id,
        'total'    => $total
    ]);

} catch (Exception $e) {
    $conn->rollback();
    echo json_encode(['success' => false, 'message' => 'Failed to place order. Please try again.']);
}

$conn->close();
?>
