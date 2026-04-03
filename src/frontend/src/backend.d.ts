import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Category {
    id: bigint;
    name: string;
    color: string;
    budget: number;
}
export interface Transaction {
    id: bigint;
    categoryId: bigint;
    transactionType: TransactionType;
    date: string;
    description: string;
    amount: number;
}
export enum TransactionType {
    expense = "expense",
    income = "income"
}
export interface backendInterface {
    addCategory(name: string, color: string, budget: number): Promise<bigint>;
    addTransaction(amount: number, description: string, categoryId: bigint, transactionType: TransactionType, date: string): Promise<bigint>;
    deleteCategory(id: bigint): Promise<void>;
    deleteTransaction(id: bigint): Promise<void>;
    getCategories(): Promise<Array<Category>>;
    getTransactions(): Promise<Array<Transaction>>;
    getTransactionsByAmount(): Promise<Array<Transaction>>;
    seedDefaultCategories(): Promise<void>;
    updateCategory(id: bigint, name: string, color: string, budget: number): Promise<void>;
    updateTransaction(id: bigint, amount: number, description: string, categoryId: bigint, transactionType: TransactionType, date: string): Promise<void>;
}
