import Dexie, { Table } from "dexie";

export type Product = {
  id?: number; sku: string; name: string; category: "Ladies"|"Gents"|"Kids";
  variant: string; unit: "Piece"|"Meter"|"Thaan"|"Suit"; barcode: string;
  purchasePrice: number; dealerPrice: number; wholesalePrice: number; retailPrice: number;
  stockQty: number; createdAt: string;
};
export type Customer = {id?:number; name:string; phone:string; city:string; openingBalance:number; createdAt:string};
export type StockMove = {id?:number; productId:number; type:string; quantity:number; unit:string; note:string; createdAt:string};

class EmanDB extends Dexie {
  products!: Table<Product, number>;
  customers!: Table<Customer, number>;
  stockMoves!: Table<StockMove, number>;
  constructor() {
    super("EmanCollectionDB");
    this.version(1).stores({
      products: "++id,&sku,&barcode,name,category,unit,createdAt",
      customers: "++id,name,phone,city",
      stockMoves: "++id,productId,type,createdAt"
    });
  }
}
export const db = typeof window !== "undefined" ? new EmanDB() : null;
