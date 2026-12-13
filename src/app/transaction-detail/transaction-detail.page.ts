import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Transaction } from '../models/transaction';
import { TransactionService } from '../services/transaction';

@Component({
  selector: 'app-transaction-detail',
  templateUrl: './transaction-detail.page.html',
  styleUrls: ['./transaction-detail.page.scss'],
  standalone: false
})
export class TransactionDetailPage implements OnInit {
  transaction?: Transaction;
  isLoading = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private transactionService: TransactionService,
    private changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.loadTransaction(params['id']);
    });
  }

  loadTransaction(id: number): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.transactionService.transactionDetail(id).subscribe((data) => {
      if (data.result === 'error') {
        this.errorMessage = data.message;
      } else {
        this.transaction = data;
      }
      this.isLoading = false;
      this.changeDetector.markForCheck();
    }, (error) => {
      this.errorMessage = 'Gagal memuat detail transaksi. Periksa koneksi internet.';
      this.isLoading = false;
      this.changeDetector.markForCheck();
    });
  }
}