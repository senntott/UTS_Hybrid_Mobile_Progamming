import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';
import { AlertController } from '@ionic/angular/lazy';
import { Subscription } from 'rxjs';
import { Product } from '../models/product';
import { CartService } from '../services/cart';
import { ProductService } from '../services/product';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false
})
export class Tab2Page implements OnInit, OnDestroy {
  // Daftar produk yang ditampilkan pada halaman.
  products: Product[] = [];
  // Kata kunci untuk menyaring produk berdasarkan nama atau kategori.
  searchTerm = '';
  // Jumlah total barang yang saat ini ada di keranjang.
  cartCount = 0;
  // Pesan hasil aksi yang ditampilkan kepada pengguna.
  message = '';

  private productSubscription?: Subscription;
  private cartSubscription?: Subscription;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private alertController: AlertController,
    private changeDetector: ChangeDetectorRef
  ) {}

  // Dengarkan perubahan daftar produk dan isi keranjang agar tampilan selalu diperbarui.
  ngOnInit(): void {
    this.productSubscription =
      this.productService.products$.subscribe(products => {
        this.products = products;
        this.changeDetector.markForCheck();
      });

    this.cartSubscription =
      this.cartService.items$.subscribe(items => {
        // Hitung jumlah unit barang, termasuk kuantitas berulang dari item yang sama.
        this.cartCount = items.reduce((count, item) => count + item.qty, 0);
        this.changeDetector.markForCheck();
      });
  }

  // Ambil kondisi produk dan keranjang terbaru setiap kali halaman dibuka.
  ionViewWillEnter(): void {
    this.products = this.productService.getProducts();
    this.cartCount = this.cartService.getItemCount();
    this.message = '';
    this.changeDetector.markForCheck();
  }

  // Lepaskan subscription saat halaman dihancurkan.
  ngOnDestroy(): void {
    this.productSubscription?.unsubscribe();
    this.cartSubscription?.unsubscribe();
  }

  // Kembalikan produk yang cocok dengan kata kunci nama atau kategori.
  get filteredProducts(): Product[] {
    const keyword = this.searchTerm.trim().toLowerCase();

    // Jika kolom pencarian kosong, tampilkan seluruh produk.
    if (!keyword) {
      return this.products;
    }

    return this.products.filter(product =>
      product.name.toLowerCase().includes(keyword)
      || product.category.toLowerCase().includes(keyword)
    );
  }

  // Gunakan gambar pengganti ketika gambar produk gagal dimuat.
  onProductImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.onerror = null;
    image.src = 'https://placehold.co/120x120?text=Gambar+Tidak+Tersedia';
  }

  // Tambahkan produk ke keranjang dan siapkan pesan sesuai hasilnya.
  addToCart(product: Product): void {
    const added = this.cartService.addProduct(product);

    this.message = added
      ? `${product.name} ditambahkan ke keranjang.`
      : `Stok ${product.name} habis atau sudah mencapai batas stok.`;
  }

  // Minta konfirmasi sebelum menghapus produk dari daftar.
  async confirmDelete(product: Product): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Hapus Produk?',
      message: `Yakin ingin menghapus produk "${product.name}"?`,
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Hapus',
          role: 'destructive'
        }
      ],
      backdropDismiss: false
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();

    // Hentikan proses jika pengguna membatalkan atau menutup dialog tanpa menghapus.
    if (role !== 'destructive') {
      return;
    }

    // Hapus produk setelah dikonfirmasi, lalu tampilkan status hasilnya.
    const deleted = this.productService.deleteProduct(product.id);
    this.message = deleted
      ? `${product.name} berhasil dihapus.`
      : 'Produk gagal dihapus.';
    this.changeDetector.markForCheck();
  }
}