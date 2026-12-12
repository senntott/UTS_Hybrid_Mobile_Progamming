<?php
include 'koneksi.php';

$id = $_GET['id'];

$sql = "SELECT * FROM products WHERE id = $id";
$result = $conn->query($sql);
$row = $result->fetch_assoc();

if ($row) {
    $data = [
        "id" => (int)$row['id'],
        "name" => $row['name'],
        "category" => $row['category'],
        "buyPrice" => (int)$row['buy_price'],
        "sellPrice" => (int)$row['sell_price'],
        "stock" => (int)$row['stock'],
        "image" => $row['image']
    ];
} else {
    $data = ["result" => "error", "message" => "Produk tidak ditemukan"];
}

echo json_encode($data);
$conn->close();
?>