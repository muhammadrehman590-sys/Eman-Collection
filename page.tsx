"use client";
import { useEffect, useMemo, useState } from "react";
import { db, Product, Customer } from "../lib/db";

const blank: Omit<Product,"id"|"createdAt"> = {
 sku:"",name:"",category:"Ladies",variant:"",unit:"Meter",barcode:"",
 purchasePrice:0,dealerPrice:0,wholesalePrice:0,retailPrice:0,stockQty:0
};
export default function Home(){
 const [tab,setTab]=useState("dashboard"),[lang,setLang]=useState<"EN"|"UR">("EN");
 const [products,setProducts]=useState<Product[]>([]),[customers,setCustomers]=useState<Customer[]>([]);
 const [form,setForm]=useState(blank),[customer,setCustomer]=useState({name:"",phone:"",city:"",openingBalance:0});
 const [search,setSearch]=useState(""),[notice,setNotice]=useState(""),[scan,setScan]=useState(""),[dbReady,setDbReady]=useState(false);
 const [online,setOnline]=useState(true);
 const ur=lang==="UR";
 async function refresh(){
  if(!db)return;
  const [p,c]=await Promise.all([db.products.orderBy("createdAt").reverse().toArray(),db.customers.toArray()]);
  setProducts(p);setCustomers(c);setDbReady(true);
 }
 useEffect(()=>{refresh();setOnline(navigator.onLine);const on=()=>setOnline(navigator.onLine);window.addEventListener("online",on);window.addEventListener("offline",on);return()=>{window.removeEventListener("online",on);window.removeEventListener("offline",on)}},[]);
 const filtered=useMemo(()=>products.filter(p=>[p.sku,p.name,p.barcode,p.category,p.variant].join(" ").toLowerCase().includes(search.toLowerCase())),[products,search]);
 async function addProduct(e:React.FormEvent){
  e.preventDefault(); if(!db)return;
  try{
   await db.products.add({...form,sku:form.sku.trim(),barcode:form.barcode.trim(),createdAt:new Date().toISOString()});
   await refresh();setForm(blank);setNotice(ur?"پروڈکٹ محفوظ ہوگئی۔":"Product saved on this device.");
  }catch(err){setNotice("Save failed. SKU and barcode must be unique. "+String(err))}
 }
 async function addCustomer(e:React.FormEvent){
  e.preventDefault();if(!db)return;
  await db.customers.add({...customer,createdAt:new Date().toISOString()});
  setCustomer({name:"",phone:"",city:"",openingBalance:0});await refresh();setNotice("Customer saved on this device.");
 }
 async function lookup(){
  if(!db||!scan.trim())return;
  const p=await db.products.where("barcode").equals(scan.trim()).first();
  setNotice(p?`${p.name} | ${p.sku} | ${p.stockQty} ${p.unit}`:"Barcode not found on this device.");
 }
 async function exportBackup(){
  if(!db)return;
  const data={app:"Eman Collection",version:"1.1",exportedAt:new Date().toISOString(),products:await db.products.toArray(),customers:await db.customers.toArray(),stockMoves:await db.stockMoves.toArray()};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="eman-collection-backup.json";a.click();URL.revokeObjectURL(a.href);
 }
 const nav=[["dashboard",ur?"ڈیش بورڈ":"Dashboard"],["products",ur?"پروڈکٹس":"Products"],["barcode",ur?"بارکوڈ":"Barcode"],["customers",ur?"کسٹمرز":"Customers"],["purchase",ur?"خریداری":"Purchase"],["sales",ur?"فروخت":"Sales"],["stock",ur?"اسٹاک":"Stock"],["party",ur?"پارٹی اسٹاک":"Party Stock"],["accounts",ur?"حسابات":"Accounts"],["reports",ur?"رپورٹس":"Reports"]];
 return <main className="shell">
  <aside className="sidebar"><div className="brand"><div className="mark">EC</div><div><b>EMAN COLLECTION</b><small>OFFLINE WHOLESALE ERP</small></div></div><div className="navlabel">MAIN MENU</div>{nav.map(([id,label])=><button key={id} className={`nav ${tab===id?"active":""}`} onClick={()=>setTab(id)}>{label}</button>)}<div className="sidefoot">Offline-first workspace<br/>Data stored on this device</div></aside>
  <section className="main"><header className="topbar"><div><div className="eyebrow">EMAN COLLECTION / {tab.toUpperCase()}</div><h1>{nav.find(x=>x[0]===tab)?.[1]}</h1></div><div className="topactions"><span className="status ok">● Local database ready</span><span className={`status ${online?"ok":"warn"}`}>{online?"Internet available":"Offline mode"}</span><button className="lang" onClick={()=>setLang(lang==="EN"?"UR":"EN")}>{lang==="EN"?"اردو":"English"}</button></div></header>
  {notice&&<div className="notice">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
  {tab==="dashboard"&&<div className="content"><div className="welcome"><div><span className="eyebrow light">OFFLINE-FIRST BUSINESS WORKSPACE</span><h2>Manage your clothing business<br/>even without internet.</h2><p>Products and customer records are stored locally on this device.</p></div><div className="welcomeBadge">EC</div></div><div className="stats"><Stat title="Products" value={String(products.length)} sub="Saved locally"/><Stat title="Customers" value={String(customers.length)} sub="Saved locally"/><Stat title="Categories" value="Ladies + Gents" sub="Kids category also available"/><Stat title="Price levels" value="4" sub="Purchase / Dealer / Wholesale / Retail"/></div><div className="panel"><h3>Quick start</h3><div className="steps"><div><b>01</b><span>Add products</span></div><div><b>02</b><span>Register customers</span></div><div><b>03</b><span>Use barcode lookup</span></div><div><b>04</b><span>Export regular backups</span></div></div><div className="backup"><button className="primary" onClick={exportBackup}>Export local backup</button><small>Keep a backup file somewhere safe. Browser data is device-specific.</small></div></div></div>}
  {tab==="products"&&<div className="content gridlayout"><section className="panel"><h3>Add product</h3><p className="sub">Saved locally without internet.</p><form className="formgrid" onSubmit={addProduct}>
   <Field label="SKU / Article No." value={form.sku} onChange={v=>setForm({...form,sku:v})} required/><Field label="Product name" value={form.name} onChange={v=>setForm({...form,name:v})} required/>
   <label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value as any})}><option>Ladies</option><option>Gents</option><option>Kids</option></select></label>
   <Field label="Colour / Size / Variant" value={form.variant} onChange={v=>setForm({...form,variant:v})}/>
   <label>Unit<select value={form.unit} onChange={e=>setForm({...form,unit:e.target.value as any})}>{["Piece","Meter","Thaan","Suit"].map(x=><option key={x}>{x}</option>)}</select></label>
   <Field label="Barcode (unique)" value={form.barcode} onChange={v=>setForm({...form,barcode:v})}/>
   <Field label="Purchase price" type="number" value={String(form.purchasePrice)} onChange={v=>setForm({...form,purchasePrice:Number(v)})}/>
   <Field label="Dealer price" type="number" value={String(form.dealerPrice)} onChange={v=>setForm({...form,dealerPrice:Number(v)})}/>
   <Field label="Wholesale price" type="number" value={String(form.wholesalePrice)} onChange={v=>setForm({...form,wholesalePrice:Number(v)})}/>
   <Field label="Retail price" type="number" value={String(form.retailPrice)} onChange={v=>setForm({...form,retailPrice:Number(v)})}/>
   <Field label="Opening stock" type="number" value={String(form.stockQty)} onChange={v=>setForm({...form,stockQty:Number(v)})}/>
   <button className="primary full">Save product</button></form></section><section className="panel"><h3>Product catalogue</h3><p className="sub">{filtered.length} products</p><input className="search" placeholder="Search product / SKU / barcode" value={search} onChange={e=>setSearch(e.target.value)}/><div className="tablewrap"><table><thead><tr><th>SKU</th><th>Product</th><th>Unit</th><th>Stock</th><th>Wholesale</th></tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td>{p.sku}</td><td><b>{p.name}</b><small>{p.category} · {p.variant}</small></td><td>{p.unit}</td><td>{p.stockQty}</td><td>PKR {p.wholesalePrice.toLocaleString()}</td></tr>)}{!filtered.length&&<tr><td colSpan={5} className="empty">No products added yet.</td></tr>}</tbody></table></div></section></div>}
  {tab==="customers"&&<div className="content gridlayout"><section className="panel"><h3>Add customer</h3><form className="formgrid" onSubmit={addCustomer}><Field label="Customer / Shop name" value={customer.name} onChange={v=>setCustomer({...customer,name:v})} required/><Field label="Phone" value={customer.phone} onChange={v=>setCustomer({...customer,phone:v})}/><Field label="City" value={customer.city} onChange={v=>setCustomer({...customer,city:v})}/><Field label="Opening balance" type="number" value={String(customer.openingBalance)} onChange={v=>setCustomer({...customer,openingBalance:Number(v)})}/><button className="primary full">Save customer</button></form></section><section className="panel"><h3>Customer list</h3><div className="tablewrap"><table><thead><tr><th>Name</th><th>Phone</th><th>City</th><th>Opening balance</th></tr></thead><tbody>{customers.map(c=><tr key={c.id}><td>{c.name}</td><td>{c.phone}</td><td>{c.city}</td><td>{c.openingBalance}</td></tr>)}{!customers.length&&<tr><td colSpan={4} className="empty">No customers added yet.</td></tr>}</tbody></table></div></section></div>}
  {tab==="barcode"&&<div className="content"><section className="panel narrow"><h3>Barcode lookup</h3><p className="sub">Works offline with USB/Bluetooth keyboard-style scanners.</p><div className="scanrow"><input value={scan} onChange={e=>setScan(e.target.value)} onKeyDown={e=>e.key==="Enter"&&lookup()} placeholder="Scan or enter barcode"/><button className="primary" onClick={lookup}>Find item</button></div><p className="hint">This MVP looks up a barcode already saved against a product. Barcode generation, camera scan and sticker printing are next build items.</p></section></div>}
  {!["dashboard","products","barcode","customers"].includes(tab)&&<div className="content"><section className="panel placeholder"><div className="placeholderIcon">✦</div><h3>{nav.find(x=>x[0]===tab)?.[1]} module</h3><p>This is in the next development phase. The current MVP provides local product and customer records.</p><span className="pill">Planned module</span></section></div>}
  <footer>© {new Date().getFullYear()} Eman Collection · Offline-first MVP · Local device database</footer></section></main>
}
function Stat({title,value,sub}:{title:string,value:string,sub:string}){return <div className="stat"><span>{title}</span><strong>{value}</strong><small>{sub}</small></div>}
function Field({label,value,onChange,type="text",required=false}:{label:string,value:string,onChange:(v:string)=>void,type?:string,required?:boolean}){return <label>{label}<input type={type} value={value} required={required} onChange={e=>onChange(e.target.value)}/></label>}
