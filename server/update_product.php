<?php
include 'koneksi.php';

extract($_POST);

$stmt = $conn->prepare(
    "UPDATE products SET name=?, category=?, buy_price=?, sell_price=?, stock=?, image=? WHERE id=?"
);
$stmt->bind_param("ssiiisi", $name, $category, $buyPrice, $sellPrice, $stock, $image, $id);

if ($stmt->execute()) {
    $arr = ["result" => "success"];
} else {
    $arr = ["result" => "error", "message" => "Gagal update produk"];
}

echo json_encode($arr);
$stmt->close();
$conn->close();
?>