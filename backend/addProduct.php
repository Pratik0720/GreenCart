<?php
// =====================================================
// addProduct.php - Admin: Add New Product
// Method: POST
// Body: { name, price }
// =====================================================

require_once 'cors.php';
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$data  = json_decode(file_get_contents("php://input"), true);
$name  = isset($data['name'])  ? trim($data['name'])  : '';
$price = isset($data['price']) ? (float)$data['price'] : 0;

if (empty($name) || $price <= 0) {
    echo json_encode(['success' => false, 'message' => 'Valid product name and price are required.']);
    exit();
}

$stmt = $conn->prepare("INSERT INTO products (name, price) VALUES (?, ?)");
$stmt->bind_param("sd", $name, $price);

if ($stmt->execute()) {
    echo json_encode([
        'success' => true,
        'message' => 'Product added successfully.',
        'id'      => $conn->insert_id,
        'name'    => $name,
        'price'   => $price
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to add product.']);
}

$stmt->close();
$conn->close();
?>
