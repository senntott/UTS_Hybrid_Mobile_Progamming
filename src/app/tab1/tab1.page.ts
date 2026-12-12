import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';
import { Subscription } from 'rxjs';
import { ProductService } from '../services/product';
import { TransactionService } from '../services/transaction';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false
})
export class Tab1Page implements OnInit, OnDestroy {
  // Ringkasan jumlah produk yang tersedia.
  totalProduk = 0;
  // Jumlah transaksi yang terjadi hari ini.
  totalTransaksiHariIni = 0;
  // Nama produk dengan penjualan tertinggi hari ini atau pesan jika belum ada transaksi.
  produkTerlaris = 'Belum ada transaksi';

  // Subscription dipakai untuk menerima perubahan produk dan transaksi.
  private productSubscription?: Subscription;
  private transactionSubscription?: Subscription;

  // Menerima service data dan deteksi perubahan melalui dependency injection.
  constructor(
    private productService: ProductService,
    private transactionService: TransactionService,
    private changeDetector: ChangeDetectorRef
  ) {}

  // Pantau perubahan produk dan transaksi agar ringkasan dashboard tetap terbaru.
  ngOnInit(): void {
    this.productSubscription =
      this.productService.products$.subscribe(products => {
        // Perbarui jumlah produk saat daftar produk berubah.
        this.totalProduk = products.length;
        this.changeDetector.markForCheck();
      });

    this.transactionSubscription =
      this.transactionService.transactions$.subscribe(() => {
        // Hitung ulang ringkasan transaksi saat data transaksi berubah.
        this.loadTransactionSummary();
        this.changeDetector.markForCheck();
      });
  }

  // Segarkan data setiap kali tab dashboard ditampilkan kembali.
  ionViewWillEnter(): void {
    this.totalProduk = this.productService.getProducts().length;
    this.loadTransactionSummary();
    this.changeDetector.markForCheck();
  }

  // Hentikan subscription agar tidak berjalan setelah halaman dihancurkan.
  ngOnDestroy(): void {
    this.productSubscription?.unsubscribe();
    this.transactionSubscription?.unsubscribe();
  }

  // Ambil jumlah transaksi hari ini dan produk terlaris dari service transaksi.
  private loadTransactionSummary(): void {
    this.totalTransaksiHariIni =
      this.transactionService.getTotalTransactionsToday();
    this.produkTerlaris =
      this.transactionService.getBestSellingProductToday();
  }
}
