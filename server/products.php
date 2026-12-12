<?php
include 'koneksi.php';

$sql = "SELECT * FROM products ORDER BY name";
$result = $conn->query($sql);

$data = array();
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $data[] = [
            "id" => (int)$row['id'],
            "name" => $row['name'],
            "category" => $row['category'],
            "buyPrice" => (int)$row['buy_price'],
            "sellPrice" => (int)$row['sell_price'],
            "stock" => (int)$row['stock'],
            "image" => $row['image']
        ];
    }
}

echo json_encode($data);
$conn->close();
?>