<?php
include 'koneksi.php';

extract($_POST);

$stmt = $conn->prepare(
    "INSERT INTO products (name, category, buy_price, sell_price, stock, image) VALUES (?, ?, ?, ?, ?, ?)"
);
$stmt->bind_param("ssiiis", $name, $category, $buyPrice, $sellPrice, $stock, $image);

if ($stmt->execute()) {
    $arr = ["result" => "success"];
} else {
    $arr = ["result" => "error", "message" => "Gagal simpan produk"];
}

echo json_encode($arr);
$stmt->close();
$conn->close();
?>