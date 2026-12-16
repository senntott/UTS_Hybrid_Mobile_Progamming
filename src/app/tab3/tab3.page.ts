import { ChangeDetectorRef, Component } from '@angular/core';
import { Transaction } from '../models/transaction';
import { TransactionService } from '../services/transaction';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: false
})
export class Tab3Page {
  transactions: Transaction[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(
    private transactionService: TransactionService,
    private changeDetector: ChangeDetectorRef
  ) { }

  ionViewWillEnter(): void {
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.transactionService.transactionList().subscribe((data) => {
      this.transactions = [];
      for (let i = data.length - 1; i >= 0; i--) {
        this.transactions.push(data[i]);
      }
      this.isLoading = false;
      this.changeDetector.markForCheck();
    }, (error) => {
      this.errorMessage = 'Gagal memuat riwayat transaksi. Periksa koneksi internet.';
      this.isLoading = false;
      this.changeDetector.markForCheck();
    });
  }
}