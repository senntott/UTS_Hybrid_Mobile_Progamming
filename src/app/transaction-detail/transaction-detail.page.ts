import { Component, OnInit } from '@angular/core';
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
  // Menyimpan data transaksi yang akan ditampilkan jika transaksi ditemukan.
  transaction?: Transaction;

  // Menerima parameter route dan service transaksi melalui dependency injection.
  constructor(
    private route: ActivatedRoute,
    private transactionService: TransactionService
  ) {}

  // Membaca ID transaksi dari URL, lalu mengambil detail transaksi berdasarkan ID tersebut.
  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      // Ubah ID dari parameter URL menjadi angka sebelum pencarian.
      const id = Number(params.get('id'));
      this.transaction = this.transactionService.getTransactionById(id);
    });
  }
}