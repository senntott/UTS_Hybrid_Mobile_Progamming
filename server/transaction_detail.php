<?php
include 'koneksi.php';

$id = $_GET['id'];

$sql = "SELECT * FROM transactions WHERE id = $id";
$result = $conn->query($sql);
$row = $result->fetch_assoc();

if ($row) {
    $data = [
        "id" => (int)$row['id'],
        "date" => $row['date'],
        "total" => (int)$row['total']
    ];

    $customer_id = $row['customer_id'];
    $result2 = $conn->query("SELECT * FROM customers WHERE id = $customer_id");
    $customer = $result2->fetch_assoc();
    $data['customer'] = [
        "id" => (int)$customer['id'],
        "name" => $customer['name'],
        "phone" => $customer['phone']
    ];

    $result3 = $conn->query("SELECT * FROM transaction_items WHERE transaction_id = $id");
    $items = array();
    if ($result3->num_rows > 0) {
        while ($item = $result3->fetch_assoc()) {
            $items[] = [
                "productId" => (int)$item['product_id'],
                "name" => $item['name'],
                "price" => (int)$item['price'],
                "qty" => (int)$item['qty']
            ];
        }
    }
    $data['items'] = $items;
} else {
    $data = ["result" => "error", "message" => "Transaksi tidak ditemukan"];
}

echo json_encode($data);
$conn->close();
?>