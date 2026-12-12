
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Product } from '../models/product';
import { ProductService } from '../services/product';


@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.page.html',
  styleUrls: ['./product-detail.page.scss'],
  standalone: false
})
// Halaman detail produk memuat data produk saat komponen pertama kali diinisialisasi.
export class ProductDetailPage implements OnInit {
  // Menyimpan produk yang sedang ditampilkan; nilainya belum tersedia sebelum data dimuat.
  product?: Product;

  // Menerima route aktif dan service produk melalui dependency injection.
  constructor(
    private route: ActivatedRoute,
    private productService: ProductService
  ) {}

  // Membaca ID produk dari parameter URL lalu mengambil data produk yang sesuai.
  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      // Ubah parameter ID dari URL yang berupa teks menjadi angka.
      const id = Number(params.get('id'));
      // Cari dan simpan produk berdasarkan ID tersebut.
      this.product = this.productService.getProductById(id);
    });
  }

  // Menghitung perkiraan keuntungan per produk dari selisih harga jual dan harga beli.
  get estimatedProfit(): number {
    // Kembalikan nol jika data produk belum tersedia.
    if (!this.product) {
      return 0;
    }

    // Hitung selisih antara harga jual dan harga beli produk.
    return this.product.sellPrice - this.product.buyPrice;
  }
}