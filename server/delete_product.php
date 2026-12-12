<?php
include 'koneksi.php';

extract($_POST);

$stmt = $conn->prepare("DELETE FROM products WHERE id=?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    $arr = ["result" => "success"];
} else {
    $arr = ["result" => "error", "message" => "Gagal menghapus produk"];
}

echo json_encode($arr);
$stmt->close();
$conn->close();
?>