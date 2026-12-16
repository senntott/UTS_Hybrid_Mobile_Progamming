import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';
import { Subscription } from 'rxjs';
import { CartItem } from '../models/cart-item';
import { CartService } from '../services/cart';
import { ProductService } from '../services/product';
import { TransactionService } from '../services/transaction';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: false
})
export class CartPage implements OnInit, OnDestroy {
  items: CartItem[] = [];
  total = 0;
  message = '';
  showSuccess = false;
  lastId = 0;
  lastTotal = 0;
  alertButtons = ['Selesai'];

  customerName = '';
  customerPhone = '';
  isLoading = false;

  private cartSubscription?: Subscription;

  constructor(
    private cartService: CartService,
    private productService: ProductService,
    private transactionService: TransactionService,
    private changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cartSubscription = this.cartService.items$.subscribe(items => {
      this.items = items.map(item => ({ ...item }));
      this.total = this.items.reduce(
        (sum, item) => sum + item.price * item.qty,
        0
      );
      this.changeDetector.markForCheck();
    });
  }

  ionViewWillEnter(): void {
    this.refresh();
    this.message = '';
    this.changeDetector.markForCheck();
  }

  ngOnDestroy(): void {
    this.cartSubscription?.unsubscribe();
  }

  refresh(): void {
    this.items = this.cartService.getItems();
    this.total = this.cartService.getTotal();
  }

  changeQuantity(item: CartItem, quantity: number): void {
    const updated = this.cartService.updateQuantity(item.productId, quantity);

    this.message = updated
      ? ''
      : 'Jumlah melebihi stok produk yang tersedia.';

    this.refresh();
  }

  removeItem(item: CartItem): void {
    this.cartService.removeProduct(item.productId);
    this.message = '';
    this.refresh();
  }

  checkout(): void {
    const currentItems = this.cartService.getItems();

    if (currentItems.length === 0) {
      this.message = 'Keranjang masih kosong.';
      return;
    }

    for (const item of currentItems) {
      const product = this.productService.getProductById(item.productId);

      if (product && product.stock < item.qty) {
        this.message = `Stok ${item.name} tidak mencukupi.`;
        return;
      }
    }

    let total = 0;
    for (let i = 0; i < currentItems.length; i++) {
      total = total + (currentItems[i].price * currentItems[i].qty);
    }

    const now = new Date();
    const date = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate()
      + ' ' + now.getHours() + ':' + now.getMinutes() + ':' + now.getSeconds();

    this.isLoading = true;
    this.message = '';

    this.transactionService.addTransaction(this.customerName, this.customerPhone, date, total).subscribe((response: any) => {
      if (response.result === 'success') {
        for (let i = 0; i < currentItems.length; i++) {
          this.transactionService.addTransactionItem(
            response.id, currentItems[i].productId, currentItems[i].name, currentItems[i].price, currentItems[i].qty
          ).subscribe();
        }

        this.cartService.clearCart();
        this.refresh();
        this.lastId = response.id;
        this.lastTotal = total;
        this.customerName = '';
        this.customerPhone = '';
        this.showSuccess = true;
      } else {
        this.message = response.message;
      }
      this.isLoading = false;
      this.changeDetector.markForCheck();
    }, (error) => {
      this.message = 'Checkout gagal. Periksa koneksi internet, isi keranjang tetap tersimpan.';
      this.isLoading = false;
      this.changeDetector.markForCheck();
    });
  }
}