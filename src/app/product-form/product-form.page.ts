
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Product } from '../models/product';
import { ProductService } from '../services/product';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.page.html',
  styleUrls: ['./product-form.page.scss'],
  standalone: false
})
// Halaman untuk menambah produk baru atau mengubah produk yang sudah ada.
export class ProductFormPage implements OnInit {
  // Form reaktif yang menampung nilai dan status validasi input produk.
  form: FormGroup;
  // Menandakan apakah halaman sedang mengubah produk yang sudah ada.
  isEditMode = false;
  // Menyimpan ID produk yang sedang diubah, jika halaman dibuka dalam mode edit.
  private productId?: number;

  // Menerima pembuat form, route aktif, router, dan service produk melalui dependency injection.
  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService
  ) {
    // Membuat form dan menentukan nilai awal serta aturan validasi untuk setiap field.
    this.form = this.formBuilder.group({
      // Nama wajib diisi dan minimal terdiri dari dua karakter.
      name: ['', [Validators.required, Validators.minLength(2)]],
      // Kategori wajib diisi.
      category: ['', Validators.required],
      // Harga beli wajib berupa bilangan bulat positif.
      buyPrice: [
        null,
        [Validators.required, Validators.min(1), Validators.pattern(/^[0-9]+$/)]
      ],
      // Harga jual wajib berupa bilangan bulat positif.
      sellPrice: [
        null,
        [Validators.required, Validators.min(1), Validators.pattern(/^[0-9]+$/)]
      ],
      // Stok wajib berupa bilangan bulat dan tidak boleh kurang dari nol.

      stock: [
        0,
        [Validators.required, Validators.min(0), Validators.pattern(/^[0-9]+$/)]
      ],
      //diskon
      diskon: [0],
      image: ['']
    });
  }

  // Memeriksa parameter ID dan mengisi form jika produk yang akan diubah ditemukan.
  ngOnInit(): void {
    // Ambil ID produk dari URL dan ubah menjadi angka.
    const id = Number(this.route.snapshot.paramMap.get('id'));

    // Jika ID tidak tersedia atau bukan nilai yang valid, halaman tetap dalam mode tambah.
    if (!id) {
      return;
    }

    // Cari produk berdasarkan ID dari URL.
    const product = this.productService.getProductById(id);

    // Jika produk tidak ditemukan, biarkan form dalam mode tambah.
    if (!product) {
      return;
    }

    // Aktifkan mode edit, simpan ID produk, dan masukkan data produk ke dalam form.
    this.isEditMode = true;
    this.productId = id;
    this.form.patchValue(product);
  }

  // Memeriksa apakah field sudah disentuh dan memiliki jenis error yang diminta.
  hasError(controlName: string, errorName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.touched && control.hasError(errorName);
  }

  //diskonnya
  get diskonRupiah(): number {
    const diskon = Number(this.form.value.diskon) || 0;
    const harga = Number(this.form.value.sellPrice) || 0;
    return Math.round(harga * diskon);
  }
  //buat jadi ke Rupiah
  formatRupiah(angka: number): string {
    return 'Rp' + angka.toLocaleString('id-ID');
  }

  // Validasi form, siapkan nilai produk, lalu tambahkan atau perbarui data.
  save(): void {
    // Tandai semua field sebagai disentuh agar pesan validasi dapat ditampilkan.
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // Ambil nilai form, termasuk nilai kontrol yang mungkin dinonaktifkan.
    const value = this.form.getRawValue();

    // Bersihkan teks, ubah nilai numerik, dan jadikan gambar kosong sebagai undefined.
    const productData = {
      name: String(value.name).trim(),
      category: String(value.category).trim(),
      buyPrice: Number(value.buyPrice),
      sellPrice: Number(value.sellPrice),
      stock: Number(value.stock),
      diskon: Number(value.diskon),
      image: String(value.image ?? '').trim() || undefined
    };

    // Pada mode edit, gabungkan perubahan dengan produk yang sudah ada agar data lain tetap terjaga.
    if (this.isEditMode && this.productId !== undefined) {
      const existingProduct =
        this.productService.getProductById(this.productId);

      // Perbarui produk jika data produk yang akan diubah masih tersedia.
      if (existingProduct) {
        this.productService.updateProduct({
          ...existingProduct,
          ...productData
        });
      }
    } else {
      // Jika bukan mode edit, tambahkan produk baru.
      this.productService.addProduct(productData);
    }

    // Kembali ke tab daftar produk setelah penyimpanan selesai.
    void this.router.navigateByUrl('/tabs/tab2');
  }
}