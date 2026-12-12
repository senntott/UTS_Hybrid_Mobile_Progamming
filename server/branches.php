<?php
include 'koneksi.php';

$sql = "SELECT * FROM branches";
$result = $conn->query($sql);

$data = array();
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $data[] = [
            "id" => (int)$row['id'],
            "name" => $row['name'],
            "address" => $row['address'],
            "openHours" => $row['open_hours'],
            "lat" => (float)$row['lat'],
            "lon" => (float)$row['lon']
        ];
    }
}

echo json_encode($data);
$conn->close();
?>