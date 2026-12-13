import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Product } from '../models/product';
import { ProductService } from '../services/product';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.page.html',
  styleUrls: ['./product-detail.page.scss'],
  standalone: false
})
export class ProductDetailPage implements OnInit {
  product?: Product;
  isLoading = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.loadProduct(params['id']);
    });
  }

  loadProduct(id: number): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.productDetail(id).subscribe((data) => {
      if (data.result === 'error') {
        this.errorMessage = data.message;
      } else {
        this.product = data;
      }
      this.isLoading = false;
      this.changeDetector.markForCheck();
    }, (error) => {
      this.errorMessage = 'Gagal memuat detail produk. Periksa koneksi internet.';
      this.isLoading = false;
      this.changeDetector.markForCheck();
    });
  }

  get estimatedProfit(): number {
    if (!this.product) {
      return 0;
    }

    return this.product.sellPrice - this.product.buyPrice;
  }
}