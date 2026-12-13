import { Service, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models/product';

@Service()
export class ProductService {
  private readonly http = inject(HttpClient);

  apiUrl = 'https://ubaya.fun/hybrid/160424067/simobile';

  products: Product[] = [];

  productList(): Observable<any> {
    return this.http.get(this.apiUrl + '/products.php');
  }

  productDetail(id: number): Observable<any> {
    return this.http.get(this.apiUrl + '/product_detail.php?id=' + id);
  }

  addProduct(p_name: string, p_category: string, p_buyPrice: number, p_sellPrice: number, p_stock: number, p_image: string) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('name', p_name);
    body.set('category', p_category);
    body.set('buyPrice', p_buyPrice.toString());
    body.set('sellPrice', p_sellPrice.toString());
    body.set('stock', p_stock.toString());
    body.set('image', p_image);
    const urlEncodedData = body.toString();

    return this.http.post(this.apiUrl + '/new_product.php', urlEncodedData, { headers });
  }

  updateProduct(p_id: number, p_name: string, p_category: string, p_buyPrice: number, p_sellPrice: number, p_stock: number, p_image: string) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('id', p_id.toString());
    body.set('name', p_name);
    body.set('category', p_category);
    body.set('buyPrice', p_buyPrice.toString());
    body.set('sellPrice', p_sellPrice.toString());
    body.set('stock', p_stock.toString());
    body.set('image', p_image);
    const urlEncodedData = body.toString();

    return this.http.post(this.apiUrl + '/update_product.php', urlEncodedData, { headers });
  }

  deleteProduct(p_id: number) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('id', p_id.toString());
    const urlEncodedData = body.toString();

    return this.http.post(this.apiUrl + '/delete_product.php', urlEncodedData, { headers });
  }

  uploadImage(p_name: string, p_base64: string) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('name', p_name);
    body.set('base64', p_base64);
    const urlEncodedData = body.toString();

    return this.http.post(this.apiUrl + '/upload_image.php', urlEncodedData, { headers });
  }

  getProductById(id: number): Product | undefined {
    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].id === id) {
        return this.products[i];
      }
    }
    return undefined;
  }
}