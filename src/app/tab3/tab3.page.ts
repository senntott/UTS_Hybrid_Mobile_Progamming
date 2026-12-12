import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';
import { Subscription } from 'rxjs';
import { Transaction } from '../models/transaction';
import { TransactionService } from '../services/transaction';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: false
})
export class Tab3Page implements OnInit, OnDestroy {
  // Daftar transaksi yang ditampilkan pada halaman riwayat.
  transactions: Transaction[] = [];
  // Subscription untuk menerima pembaruan daftar transaksi.
  private transactionSubscription?: Subscription;

  // Menerima service transaksi dan deteksi perubahan melalui dependency injection.
  constructor(
    private transactionService: TransactionService,
    private changeDetector: ChangeDetectorRef
  ) {}

  // Pantau perubahan transaksi agar daftar riwayat diperbarui secara langsung.
  ngOnInit(): void {
    this.transactionSubscription =
      this.transactionService.transactions$.subscribe(transactions => {
        this.transactions = transactions;
        this.changeDetector.markForCheck();
      });
  }

  // Muat ulang transaksi setiap kali halaman riwayat dibuka kembali.
  ionViewWillEnter(): void {
    this.transactions = this.transactionService.getTransactions();
    this.changeDetector.markForCheck();
  }

  // Hentikan subscription saat halaman dihancurkan.
  ngOnDestroy(): void {
    this.transactionSubscription?.unsubscribe();
  }
}