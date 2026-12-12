<?php
include 'koneksi.php';

$sql = "SELECT * FROM transactions ORDER BY date DESC";
$result = $conn->query($sql);

$data = array();
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $transaction = [
            "id" => (int)$row['id'],
            "date" => $row['date'],
            "total" => (int)$row['total']
        ];

        $customer_id = $row['customer_id'];
        $result2 = $conn->query("SELECT * FROM customers WHERE id = $customer_id");
        $customer = $result2->fetch_assoc();
        $transaction['customer'] = [
            "id" => (int)$customer['id'],
            "name" => $customer['name'],
            "phone" => $customer['phone']
        ];

        $id = $row['id'];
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
        $transaction['items'] = $items;

        $data[] = $transaction;
    }
}

echo json_encode($data);
$conn->close();
?>