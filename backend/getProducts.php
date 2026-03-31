<?php
// =====================================================
// getProducts.php - Fetch All Products API
// Method: GET
// =====================================================

require_once 'cors.php';
require_once 'db.php';

$result = $conn->query("SELECT id, name, price FROM products ORDER BY id ASC");

if (!$result) {
    echo json_encode(['success' => false, 'message' => 'Failed to fetch products.']);
    exit();
}

$products = [];
while ($row = $result->fetch_assoc()) {
    $products[] = [
        'id'    => (int)$row['id'],
        'name'  => $row['name'],
        'price' => (float)$row['price']
    ];
}

echo json_encode(['success' => true, 'products' => $products]);

$conn->close();
?>
