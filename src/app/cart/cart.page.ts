// Import fitur Angular yang digunakan untuk membuat komponen dan mengelola lifecycle serta deteksi perubahan.
import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';
// Subscription dipakai untuk menyimpan dan menghentikan langganan Observable.
import { Subscription } from 'rxjs';
// Import model dan service yang diperlukan untuk mengelola produk, keranjang, dan transaksi.
import { CartItem } from '../models/cart-item';
import { CartService } from '../services/cart';
import { ProductService } from '../services/product';
import { TransactionService } from '../services/transaction';

// Konfigurasi selector, template, stylesheet, dan mode komponen Angular.
@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: false
})
// Komponen halaman keranjang menginisialisasi data dan membersihkan subscription saat dihancurkan.
export class CartPage implements OnInit, OnDestroy {
  // Daftar produk yang sedang ada di keranjang.
  items: CartItem[] = [];
  // Total harga seluruh produk di keranjang.
  total = 0;
  // Pesan informasi atau kesalahan yang ditampilkan kepada pengguna.
  message = '';
  // Mengatur apakah dialog konfirmasi pembayaran ditampilkan.
  showSuccess = false;
  // ID transaksi terakhir yang berhasil dibuat.
  lastId = 0;
  // Total pembayaran pada transaksi terakhir.
  lastTotal = 0;
  // Daftar tombol yang ditampilkan pada dialog pembayaran.
  alertButtons = ['Selesai'];

  // Subscription ke perubahan isi keranjang agar dapat dihentikan saat halaman dihancurkan.
  private cartSubscription?: Subscription;

  // Menerima service keranjang, produk, transaksi, dan deteksi perubahan melalui dependency injection.
  constructor(
    private cartService: CartService,
    private productService: ProductService,
    private transactionService: TransactionService,
    private changeDetector: ChangeDetectorRef
  ) {}

  // Berlangganan ke perubahan isi keranjang dan memperbarui daftar serta total harga.
  ngOnInit(): void {
    this.cartSubscription = this.cartService.items$.subscribe(items => {
      // Salin setiap item agar komponen memiliki objek tampilan tersendiri.
      this.items = items.map(item => ({ ...item }));
      // Hitung ulang total berdasarkan harga dan jumlah masing-masing item.
      this.total = this.items.reduce(
        (sum, item) => sum + item.price * item.qty,
        0
      );
      // Tandai komponen agar diperiksa kembali oleh Angular.
      this.changeDetector.markForCheck();
    });
  }

  // Dipanggil setiap kali halaman akan ditampilkan kembali.
  ionViewWillEnter(): void {
    // Ambil kondisi keranjang terbaru dan bersihkan pesan lama.
    this.refresh();
    this.message = '';
    // Minta Angular memperbarui tampilan setelah perubahan.
    this.changeDetector.markForCheck();
  }

  // Hentikan subscription untuk mencegah kebocoran memori setelah komponen dihancurkan.
  ngOnDestroy(): void {
    this.cartSubscription?.unsubscribe();
  }

  // Muat ulang daftar item dan total dari service keranjang.
  refresh(): void {
    this.items = this.cartService.getItems();
    this.total = this.cartService.getTotal();
  }

  // Perbarui jumlah item dan tampilkan pesan jika jumlah melebihi stok.
  changeQuantity(item: CartItem, quantity: number): void {
    const updated = this.cartService.updateQuantity(item.productId, quantity);

    // Kosongkan pesan jika berhasil; jika gagal, informasikan bahwa stok tidak cukup.
    this.message = updated
      ? ''
      : 'Jumlah melebihi stok produk yang tersedia.';

    // Sinkronkan tampilan dengan kondisi keranjang terbaru.
    this.refresh();
  }

  // Hapus item yang dipilih dari keranjang, lalu perbarui tampilan.
  removeItem(item: CartItem): void {
    this.cartService.removeProduct(item.productId);
    this.message = '';
    this.refresh();
  }

  // Validasi keranjang dan stok, buat transaksi, kurangi stok, lalu tampilkan konfirmasi.
  checkout(): void {
    // Ambil daftar terbaru agar proses checkout memakai isi keranjang terkini.
    const currentItems = this.cartService.getItems();

    // Cegah checkout ketika tidak ada produk di dalam keranjang.
    if (currentItems.length === 0) {
      this.message = 'Keranjang masih kosong.';
      return;
    }

    // Pastikan setiap produk masih tersedia dengan jumlah stok yang mencukupi.
    for (const item of currentItems) {
      const product = this.productService.getProductById(item.productId);

      if (!product || product.stock < item.qty) {
        this.message = `Stok ${item.name} tidak mencukupi.`;
        return;
      }
    }

    // Hitung nilai transaksi berdasarkan harga dan jumlah setiap item.
    const total = currentItems.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );

    // Simpan transaksi beserta tanggal, salinan item, dan total pembayaran.
    const transaction = this.transactionService.addTransaction({
      date: new Date().toISOString(),
      items: currentItems.map(item => ({ ...item })),
      total
    });

    // Kurangi stok produk sesuai jumlah yang dibeli pada transaksi.
    for (const item of currentItems) {
      const product = this.productService.getProductById(item.productId);

      if (product) {
        this.productService.updateProduct({
          ...product,
          stock: product.stock - item.qty
        });
      }
    }

    // Kosongkan keranjang dan perbarui data yang ditampilkan.
    this.cartService.clearCart();
    this.refresh();

    // Siapkan detail transaksi dan tampilkan dialog pembayaran berhasil.
    this.message = '';
    this.lastId = transaction.id;
    this.lastTotal = total;
    this.showSuccess = true;
    // Pastikan perubahan status komponen segera tercermin pada tampilan.
    this.changeDetector.markForCheck();
  }
}