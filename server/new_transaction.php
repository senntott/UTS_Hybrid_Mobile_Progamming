<?php
include 'koneksi.php';

extract($_POST);

if ($customer_name == "") {
    $customer_name = "Pelanggan Umum";
}

$stmt = $conn->prepare("INSERT INTO customers (name, phone) VALUES (?, ?)");
$stmt->bind_param("ss", $customer_name, $customer_phone);
$stmt->execute();
$stmt->close();

$result = $conn->query("SELECT MAX(id) AS id FROM customers");
$row = $result->fetch_assoc();
$customer_id = $row['id'];

$stmt = $conn->prepare("INSERT INTO transactions (customer_id, date, total) VALUES (?, ?, ?)");
$stmt->bind_param("isi", $customer_id, $date, $total);

if ($stmt->execute()) {
    $result = $conn->query("SELECT MAX(id) AS id FROM transactions");
    $row = $result->fetch_assoc();
    $arr = ["result" => "success", "id" => (int) $row['id']];
} else {
    $arr = ["result" => "error", "message" => "Gagal simpan transaksi"];
}

echo json_encode($arr);
$stmt->close();
$conn->close();
?> 