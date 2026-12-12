CREATE TABLE IF NOT EXISTS products (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  buy_price INT NOT NULL,
  sell_price INT NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  image VARCHAR(500) NULL
);

CREATE TABLE IF NOT EXISTS customers (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS transactions (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  date DATETIME NOT NULL,
  total INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS transaction_items (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  transaction_id INT NOT NULL,
  product_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  price INT NOT NULL,
  qty INT NOT NULL
);

CREATE TABLE IF NOT EXISTS branches (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  address VARCHAR(255) NOT NULL,
  open_hours VARCHAR(50) NOT NULL,
  lat DOUBLE NOT NULL,
  lon DOUBLE NOT NULL
);

INSERT INTO products (id, name, category, buy_price, sell_price, stock, image) VALUES
(1, 'Beras Ramos 5 kg', 'Sembako', 65000, 72000, 20, 'https://image.astronauts.cloud/product-images/2024/4/LumbungPadiBerasIndonesia1_a3ba5dc3-79f9-4cf4-a7e2-588ad7235a68_900x900.png'),
(2, 'Gula Pasir 1 kg', 'Sembako', 14500, 17000, 35, 'https://cdn.ralali.id/assets/img/Libraries/Gula-Merk-Manis-Kita-1kg_frumGRBp7Io8ZMmn_1591770384.png'),
(3, 'Minyak Goreng 1 L', 'Sembako', 16000, 19000, 24, 'https://placehold.co/300x300/png?text=Minyak+Goreng'),
(4, 'Mi Instan', 'Makanan', 2500, 3500, 60, 'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/105/MTA-2688873/indofood_indofood-mie-goreng-aceh-mie-instan_full04.jpg'),
(5, 'Telur 1 kg', 'Sembako', 26000, 30000, 18, 'https://placehold.co/300x300/png?text=Telur+1+kg'),
(6, 'Kopi Sachet', 'Minuman', 1200, 2000, 50, 'https://www.nescafe.com/id/sites/default/files/2025-01/nescafe_classic_sashet_960x960px.png'),
(7, 'Teh Celup', 'Minuman', 7000, 9000, 15, 'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/107/MTA-96823609/no-brand_teh-sariwangi-box-isi25_full01.jpg'),
(8, 'Susu UHT 1 L', 'Minuman', 17000, 21000, 12, 'https://yoline.co.id/media/products/ProductUltramilkfullcream1000ml.jpg'),
(9, 'Sabun Mandi', 'Perawatan', 3500, 5000, 0, 'https://c.alfagift.id/product/1/1_A12680808575_20250904170314977_base.png'),
(10, 'Air Mineral 600 ml', 'Minuman', 2500, 4000, 30, 'https://c.alfagift.id/product/1/1_A12460003260_20260518134546715_base.png');

INSERT INTO customers (id, name, phone) VALUES
(1, 'Budi Santoso', '081234567890');

INSERT INTO transactions (id, customer_id, date, total) VALUES
(1, 1, NOW(), 79000);

INSERT INTO transaction_items (transaction_id, product_id, name, price, qty) VALUES
(1, 1, 'Beras Ramos 5 kg', 72000, 1),
(1, 4, 'Mi Instan', 3500, 2);

INSERT INTO branches (name, address, open_hours, lat, lon) VALUES
('Toko Makmur Jaya - Pusat', 'Jl. Raya Kalirungkut, Tenggilis Mejoyo, Surabaya', '07.00 - 21.00', -7.3209, 112.7681),
('Toko Makmur Jaya - Cabang Rungkut', 'Jl. Rungkut Madya No. 25, Gunung Anyar, Surabaya', '08.00 - 20.00', -7.3330, 112.7880),
('Toko Makmur Jaya - Cabang Gubeng', 'Jl. Raya Gubeng No. 10, Gubeng, Surabaya', '08.00 - 22.00', -7.2654, 112.7520);
