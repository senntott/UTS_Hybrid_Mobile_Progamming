import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { Dexieservice } from '../services/dexieservice';
import { ProductService } from '../services/product';
import { TransactionService } from '../services/transaction';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false
})
export class Tab1Page {
  totalProduk = 0;
  totalTransaksiHariIni = 0;
  produkTerlaris = 'Belum ada transaksi';
  isLoading = false;
  errorMessage = '';

  constructor(
    private productService: ProductService,
    private transactionService: TransactionService,
    private dex: Dexieservice,
    private router: Router,
    private changeDetector: ChangeDetectorRef
  ) {}

  ionViewWillEnter(): void {
    this.loadProducts();
    this.loadTransactions();
  }

  loadProducts(): void {
    this.productService.productList().subscribe((data) => {
      this.totalProduk = data.length;
      this.productService.products = data;
      this.changeDetector.markForCheck();
      this.dex.saveProducts(data).catch(error => console.log(error));
    }, (error) => {
      this.dex.getProducts().then((cachedProducts) => {
        if (cachedProducts.length === 0) {
          this.router.navigate(['/tabs/offline']);
          return;
        }
        this.totalProduk = cachedProducts.length;
        this.productService.products = cachedProducts;
        this.changeDetector.markForCheck();
      });
    });
  }

  loadTransactions(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.transactionService.transactionList().subscribe((data) => {
      this.transactionService.transactions = data;
      this.totalTransaksiHariIni = this.transactionService.getTotalTransactionsToday();
      this.produkTerlaris = this.transactionService.getBestSellingProductToday();
      this.isLoading = false;
      this.changeDetector.markForCheck();
    }, (error) => {
      this.errorMessage = 'Gagal memuat data. Periksa koneksi internet.';
      this.isLoading = false;
      this.changeDetector.markForCheck();
    });
  }
}