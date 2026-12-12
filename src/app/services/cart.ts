
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CartItem } from '../models/cart-item';
import { Product } from '../models/product';
import { ProductService } from './product';
@Injectable({
  providedIn: 'root'
})
// Mengelola isi keranjang, penyimpanan lokal, dan notifikasi perubahan.
export class CartService {
  // Kunci penyimpanan daftar keranjang pada localStorage.
  private readonly storageKey = 'simobile-cart';

  // Menyimpan daftar item yang dipakai sebagai sumber pembaruan bagi komponen.
  private readonly itemsSubject =
    new BehaviorSubject<CartItem[]>([]);

  // Observable publik agar komponen dapat bereaksi saat isi keranjang berubah.
  readonly items$ = this.itemsSubject.asObservable();

  // Inisialisasi isi keranjang dari penyimpanan lokal.
  constructor(private productService: ProductService) {
    this.itemsSubject.next(this.loadItems());
  }

  // Mengambil isi keranjang sebagai salinan, bukan objek internal service.
  getItems(): CartItem[] {
    return this.loadItems().map(item => ({ ...item }));
  }

  // Menambahkan produk baru atau menaikkan jumlahnya satu, selama stok masih tersedia.
  addProduct(product: Product): boolean {
    const currentProduct = this.productService.getProductById(product.id);

    // Pastikan produk masih terdaftar dan memiliki stok sebelum dimasukkan.
    if (!currentProduct || currentProduct.stock <= 0) {
      return false;
    }

    const items = this.loadItems();
    const existingItem = items.find(item => item.productId === product.id);

    if (existingItem) {
      // Jangan biarkan jumlah di keranjang melampaui stok yang tersedia.
      if (existingItem.qty >= currentProduct.stock) {
        return false;
      }

      existingItem.qty += 1;
    } else {
      // Simpan informasi yang dibutuhkan keranjang, termasuk harga jual saat ini.
      items.push({
        productId: currentProduct.id,
        name: currentProduct.name,
        price: currentProduct.sellPrice,
        qty: 1,
        image: currentProduct.image
      });
    }

    // Persistenkan perubahan dan beri tahu subscriber melalui BehaviorSubject.
    this.saveItems(items);
    return true;
  }

  // Mengubah jumlah item yang sudah ada, dengan batasan berdasarkan stok produk.
  updateQuantity(productId: number, quantity: number): boolean {
    const items = this.loadItems();
    const item = items.find(cartItem => cartItem.productId === productId);

    // Tidak ada yang dapat diperbarui jika produk tidak ada di keranjang.
    if (!item) {
      return false;
    }

    // Jumlah nol atau kurang diperlakukan sebagai permintaan menghapus item.
    if (quantity <= 0) {
      return this.removeProduct(productId);
    }

    const product = this.productService.getProductById(productId);

    // Tolak pembaruan jika produk sudah tidak ada atau jumlah melampaui stok.
    if (!product || quantity > product.stock) {
      return false;
    }

    // Terapkan jumlah baru setelah semua validasi lolos.
    item.qty = quantity;
    this.saveItems(items);
    return true;
  }

  // Menghapus satu produk dari keranjang; hasil menunjukkan apakah item ditemukan.
  removeProduct(productId: number): boolean {
    const items = this.loadItems();
    const filteredItems = items.filter(item => item.productId !== productId);

    if (filteredItems.length === items.length) {
      return false;
    }

    this.saveItems(filteredItems);
    return true;
  }

  // Menghapus seluruh item dari keranjang.
  clearCart(): void {
    this.saveItems([]);
  }

  // Menghitung total unit, bukan jumlah jenis produk yang berbeda.
  getItemCount(): number {
    return this.loadItems().reduce((total, item) => total + item.qty, 0);
  }

  // Menjumlahkan subtotal semua item untuk mendapatkan total belanja.
  getTotal(): number {
    return this.loadItems().reduce(
      (total, item) => total + item.price * item.qty,
      0
    );
  }

  // Membaca data lokal; kembalikan daftar kosong jika belum ada data tersimpan.
  private loadItems(): CartItem[] {
    const savedItems = localStorage.getItem(this.storageKey);

    if (!savedItems) {
      return [];
    }

    try {
      const parsedItems: unknown = JSON.parse(savedItems);
      // Hanya gunakan data JSON berbentuk array sebagai daftar keranjang.
      return Array.isArray(parsedItems) ? parsedItems as CartItem[] : [];
    } catch {
      // Data tersimpan yang tidak valid tidak dapat digunakan sebagai isi keranjang.
      return [];
    }
  }

  private saveItems(items: CartItem[]): void {
    const copy = items.map(item => ({ ...item }));

    // Simpan data dan pancarkan state terbaru agar seluruh subscriber ikut diperbarui.
    localStorage.setItem(this.storageKey, JSON.stringify(copy));
    this.itemsSubject.next(copy);
  }
}