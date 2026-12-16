import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular/lazy';
import { Subscription, interval } from 'rxjs';
import { Product } from '../models/product';
import { CartService } from '../services/cart';
import { Dexieservice } from '../services/dexieservice';
import { ProductService } from '../services/product';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false
})
export class Tab2Page implements OnInit, OnDestroy {
  products: Product[] = [];
  searchTerm = '';
  cartCount = 0;
  message = '';
  isLoading = false;
  isOffline = false;

  private cartSubscription?: Subscription;
  private timerSubscription?: Subscription;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private dex: Dexieservice,
    private router: Router,
    private alertController: AlertController,
    private changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cartSubscription =
      this.cartService.items$.subscribe(items => {
        this.cartCount = items.reduce((count, item) => count + item.qty, 0);
        this.changeDetector.markForCheck();
      });
  }

  ionViewWillEnter(): void {
    this.cartCount = this.cartService.getItemCount();
    this.message = '';
    this.loadProducts();
  }

  ngOnDestroy(): void {
    this.cartSubscription?.unsubscribe();
    this.timerSubscription?.unsubscribe();
  }

  loadProducts(): void {
    this.isLoading = true;

    this.productService.productList().subscribe((data) => {
      this.products = data;
      this.productService.products = data;
      this.isOffline = false;
      this.isLoading = false;
      this.stopTimer();
      this.changeDetector.markForCheck();

      this.dex.saveProducts(data).catch(error => console.log(error));
    }, (error) => {
      this.dex.getProducts().then((cachedProducts) => {
        this.isLoading = false;

        if (cachedProducts.length === 0) {
          this.router.navigate(['/tabs/offline']);
          return;
        }

        this.products = cachedProducts;
        this.productService.products = cachedProducts;
        this.isOffline = true;
        this.startTimer();
        this.changeDetector.markForCheck();
      });
    });
  }

  startTimer(): void {
    if (this.timerSubscription) {
      return;
    }
    this.timerSubscription = interval(10000).subscribe(() => {
      this.loadProducts();
    });
  }

  stopTimer(): void {
    this.timerSubscription?.unsubscribe();
    this.timerSubscription = undefined;
  }

  get filteredProducts(): Product[] {
    const keyword = this.searchTerm.trim().toLowerCase();

    if (!keyword) {
      return this.products;
    }

    return this.products.filter(product =>
      product.name.toLowerCase().includes(keyword)
      || product.category.toLowerCase().includes(keyword)
    );
  }

  onProductImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.onerror = null;
    image.src = 'https://placehold.co/120x120?text=Gambar+Tidak+Tersedia';
  }

  addToCart(product: Product): void {
    const added = this.cartService.addProduct(product);

    this.message = added
      ? `${product.name} ditambahkan ke keranjang.`
      : `Stok ${product.name} habis atau sudah mencapai batas stok.`;
  }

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

    if (role !== 'destructive') {
      return;
    }

    this.isLoading = true;

    this.productService.deleteProduct(product.id).subscribe((response: any) => {
      this.isLoading = false;
      this.changeDetector.markForCheck();
      if (response.result === 'success') {
        this.cartService.removeProduct(product.id);
        this.message = `${product.name} berhasil dihapus.`;
        this.loadProducts();
      } else {
        this.message = response.message;
      }
    }, (error) => {
      this.isLoading = false;
      this.changeDetector.markForCheck();
      this.message = 'Gagal menghapus produk. Periksa koneksi internet.';
    });
  }
}