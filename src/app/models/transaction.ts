import { Customer } from './customer';

export interface TransactionItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
}

export interface Transaction {
  id: number;
  date: string;
  total: number;
  customer: Customer;
  items: TransactionItem[];
}