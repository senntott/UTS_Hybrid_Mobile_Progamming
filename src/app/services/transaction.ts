import { Service, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Transaction } from '../models/transaction';

@Service()
export class TransactionService {
  private readonly http = inject(HttpClient);

  apiUrl = 'https://ubaya.fun/hybrid/160424067/simobile';

  transactions: Transaction[] = [];

  transactionList(): Observable<any> {
    return this.http.get(this.apiUrl + '/transactions.php');
  }

  transactionDetail(id: number): Observable<any> {
    return this.http.get(this.apiUrl + '/transaction_detail.php?id=' + id);
  }

  addTransaction(p_customerName: string, p_customerPhone: string, p_date: string, p_total: number) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('customer_name', p_customerName);
    body.set('customer_phone', p_customerPhone);
    body.set('date', p_date);
    body.set('total', p_total.toString());
    const urlEncodedData = body.toString();

    return this.http.post(this.apiUrl + '/new_transaction.php', urlEncodedData, { headers });
  }

  addTransactionItem(p_transactionId: number, p_productId: number, p_name: string, p_price: number, p_qty: number) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('transaction_id', p_transactionId.toString());
    body.set('product_id', p_productId.toString());
    body.set('name', p_name);
    body.set('price', p_price.toString());
    body.set('qty', p_qty.toString());
    const urlEncodedData = body.toString();

    return this.http.post(this.apiUrl + '/new_transaction_item.php', urlEncodedData, { headers });
  }

  getTransactionsToday(): Transaction[] {
    return this.transactions.filter(transaction =>
      this.isToday(transaction.date)
    );
  }

  getTotalTransactionsToday(): number {
    return this.getTransactionsToday().length;
  }

  getBestSellingProductToday(): string {
    const quantities = new Map<string, number>();

    for (const transaction of this.getTransactionsToday()) {
      for (const item of transaction.items) {
        quantities.set(
          item.name,
          (quantities.get(item.name) ?? 0) + item.qty
        );
      }
    }

    let bestProduct = '';
    let highestQuantity = 0;

    for (const [name, quantity] of quantities) {
      if (quantity > highestQuantity) {
        bestProduct = name;
        highestQuantity = quantity;
      }
    }

    return bestProduct || 'Belum ada transaksi';
  }

  private isToday(dateValue: string): boolean {
    const transactionDate = new Date(dateValue);

    if (Number.isNaN(transactionDate.getTime())) {
      return false;
    }

    const today = new Date();

    return transactionDate.getFullYear() === today.getFullYear()
      && transactionDate.getMonth() === today.getMonth()
      && transactionDate.getDate() === today.getDate();
  }
}