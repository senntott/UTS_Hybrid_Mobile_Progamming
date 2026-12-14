import { Service } from '@angular/core';
import Dexie from 'dexie';
import { Product } from '../models/product';

@Service()
export class Dexieservice extends Dexie {
  products: Dexie.Table<Product, number>;

  constructor() {
    super('SimobileDB');
    this.version(1).stores({
      products: 'id, name',
    });

    this.products = this.table('products');
  }

  async saveProducts(products: Product[]): Promise<void> {
    const oldProducts = await this.products.toArray();
    for (let i = 0; i < oldProducts.length; i++) {
      await this.products.delete(oldProducts[i].id);
    }

    for (let i = 0; i < products.length; i++) {
      await this.products.add(products[i]);
    }
  }

  async getProducts(): Promise<Product[]> {
    return this.products.toArray();
  }
}