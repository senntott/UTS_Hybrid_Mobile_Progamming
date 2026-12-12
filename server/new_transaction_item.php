<?php
include 'koneksi.php';

extract($_POST);

$stmt = $conn->prepare(
    "INSERT INTO transaction_items (transaction_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)"
);
$stmt->bind_param("iisii", $transaction_id, $product_id, $name, $price, $qty);

if ($stmt->execute()) {
    $stmt2 = $conn->prepare("UPDATE products SET stock = stock - ? WHERE id = ?");
    $stmt2->bind_param("ii", $qty, $product_id);
    $stmt2->execute();
    $stmt2->close();
    $arr = ["result" => "success"];
} else {
    $arr = ["result" => "error", "message" => "Gagal simpan item transaksi"];
}

echo json_encode($arr);
$stmt->close();
$conn->close();
?>