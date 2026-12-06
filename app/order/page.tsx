"use client";

import React, { useState, useEffect, useMemo } from "react";
import { ShoppingBag, Plus, Minus, Search, X, Send, Store, Bike, Utensils } from "lucide-react";

const API_URL = "https://script.google.com/macros/s/AKfycbwqixQHoUj2AuLbyQvNAz-YyMJfG-3qluHeZSocX2gvfFXcUDL3Z9lTvda8TuQPNTlZ/exec";
const WHATSAPP_NUMBER = "201501974537";

const CATEGORIES = [
  "Semua",
  "Ayam",
  "Ikan",
  "Aneka Nasi Goreng",
  "Aneka Mie",
  "Menu Spesial",
  "Minuman",
];

interface MenuItem {
  id: string;
  kategori: string;
  nama: string;
  varian: string;
  harga_le: number;
  harga_idr: number;
  deskripsi?: string;
  gambar?: string;
  tersedia?: boolean | string;
}

interface CartItem extends MenuItem {
  qty: number;
}

export default function OrderPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [currency, setCurrency] = useState<"LE" | "IDR">("LE");
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Form Data Pemesan
  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState("Delivery");
  const [addressOrTable, setAddressOrTable] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [orderNotes, setOrderNotes] = useState("");

  useEffect(() => {
    async function fetchMenu() {
      try {
        const res = await fetch(API_URL);
        const data = await res.json();
        setMenuItems(data);
      } catch (err) {
        console.error("Gagal memuat menu:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchMenu();
  }, []);

  // Hitung jumlah item per kategori
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: menuItems.length };
    CATEGORIES.slice(1).forEach((cat) => {
      counts[cat] = menuItems.filter(
        (item) => item.kategori?.toLowerCase() === cat.toLowerCase()
      ).length;
    });
    return counts;
  }, [menuItems]);

  // Filter menu berdasarkan tab & pencarian
  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      const matchCat =
        selectedCategory === "Semua" ||
        item.kategori?.toLowerCase() === selectedCategory.toLowerCase();
      const matchSearch =
        item.nama?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.varian?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const updateCart = (item: MenuItem, delta: number) => {
    setCart((prev) => {
      const currentQty = prev[item.id]?.qty || 0;
      const newQty = currentQty + delta;
      if (newQty <= 0) {
        const updated = { ...prev };
        delete updated[item.id];
        return updated;
      }
      return {
        ...prev,
        [item.id]: { ...item, qty: newQty },
      };
    });
  };

  const cartList = Object.values(cart);
  const totalItems = cartList.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cartList.reduce((sum, item) => {
    const price = currency === "LE" ? Number(item.harga_le) : Number(item.harga_idr);
    return sum + price * item.qty;
  }, 0);

  const formatPrice = (le: number, idr: number) => {
    return currency === "LE" ? `${le} LE` : `${idr}K IDR`;
  };

  const handleCheckoutWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return alert("Mohon isi nama pemesan.");
    if (orderType !== "Take away" && !addressOrTable.trim()) {
      return alert(orderType === "Delivery" ? "Mohon isi alamat pengiriman." : "Mohon isi nomor meja.");
    }

    let message = `*PESANAN BARU - SURABAYA RESTO*\n`;
    message += `----------------------------------\n`;
    message += `*Nama:* ${customerName}\n`;
    message += `*Layanan:* ${orderType}\n`;
    if (orderType === "Delivery") message += `*Alamat:* ${addressOrTable}\n`;
    if (orderType === "Dine in") message += `*No. Meja:* ${addressOrTable}\n`;
    message += `*Pembayaran:* ${paymentMethod}\n`;
    message += `*Mata Uang:* ${currency === "LE" ? "Pound Mesir (LE)" : "Rupiah (IDR)"}\n`;
    message += `----------------------------------\n\n`;
    message += `*Rincian Pesanan:*\n`;

    cartList.forEach((item, idx) => {
      const unitPrice = currency === "LE" ? Number(item.harga_le) : Number(item.harga_idr);
      const subTotal = unitPrice * item.qty;
      const priceLabel = currency === "LE" ? `${subTotal} LE` : `${subTotal}K`;
      message += `${idx + 1}. *${item.nama}* (${item.varian}) x${item.qty} = ${priceLabel}\n`;
    });

    message += `\n----------------------------------\n`;
    message += `*TOTAL BAYAR: ${currency === "LE" ? `${totalPrice} LE` : `${totalPrice}K IDR`}*\n`;
    if (orderNotes.trim()) {
      message += `*Catatan:* ${orderNotes}\n`;
    }
    message += `\nTerima kasih! 🙏`;

    const encodedText = encodeURIComponent(message);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedText}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#E8FFD7] text-slate-900 pb-28 font-sans">
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-[#0F7A3A] text-white shadow-md">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Surabaya Resto"
              className="w-11 h-11 rounded-full bg-white p-0.5 object-cover shadow-sm"
            />
            <div>
              <h1 className="font-extrabold text-lg leading-tight tracking-wide">
                Surabaya Resto
              </h1>
              <p className="text-xs text-[#E8FFD7] font-medium">
                Cita Rasa Nusantara
              </p>
            </div>
          </div>

          {/* Toggle Mata Uang LE / IDR */}
          <div className="flex items-center bg-[#095427] p-1 rounded-full text-xs font-bold">
            <button
              onClick={() => setCurrency("LE")}
              className={`px-2.5 py-1 rounded-full transition ${
                currency === "LE" ? "bg-[#E8FFD7] text-[#0F7A3A]" : "text-white/80"
              }`}
            >
              LE
            </button>
            <button
              onClick={() => setCurrency("IDR")}
              className={`px-2.5 py-1 rounded-full transition ${
                currency === "IDR" ? "bg-[#E8FFD7] text-[#0F7A3A]" : "text-white/80"
              }`}
            >
              IDR
            </button>
          </div>
        </div>

        {/* SEARCH BAR */}
        <div className="max-w-2xl mx-auto px-4 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari ayam geprek, nasi goreng, es teh..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#84CC16]"
            />
          </div>
        </div>

        {/* TAB KATEGORI */}
        <div className="bg-[#f4ffeb] border-b border-[#c5e8ab] overflow-x-auto no-scrollbar">
          <div className="max-w-2xl mx-auto px-4 py-2.5 flex gap-2 whitespace-nowrap">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                    active
                      ? "bg-[#0F7A3A] text-white shadow-sm"
                      : "bg-white text-[#0F7A3A] border border-[#b8e298] hover:bg-[#e1f9ce]"
                  }`}
                >
                  {cat} ({categoryCounts[cat] || 0})
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* DAFTAR MENU */}
      <main className="max-w-2xl mx-auto px-4 pt-4">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white/70 h-28 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredMenu.length === 0 ? (
          <div className="text-center py-12 bg-white/80 rounded-2xl border border-[#c5e8ab]">
            <p className="text-slate-600 font-medium">Menu tidak ditemukan.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredMenu.map((item) => {
              const qty = cart[item.id]?.qty || 0;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-3.5 shadow-sm border border-[#cbeaa8] flex flex-col justify-between gap-3"
                >
                  <div className="flex gap-3">
                    {item.gambar && (
                      <img
                        src={item.gambar}
                        alt={item.nama}
                        className="w-20 h-20 rounded-xl object-cover bg-slate-100 shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#E8FFD7] text-[#0F7A3A] mb-1">
                        {item.varian || item.kategori}
                      </span>
                      <h3 className="font-bold text-slate-900 text-sm leading-snug">
                        {item.nama}
                      </h3>
                      {item.deskripsi && (
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                          {item.deskripsi}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div>
                      <span className="font-extrabold text-[#0F7A3A] text-base">
                        {formatPrice(item.harga_le, item.harga_idr)}
                      </span>
                      <span className="text-[11px] text-slate-400 ml-1.5">
                        ({currency === "LE" ? `${item.harga_idr}K` : `${item.harga_le} LE`})
                      </span>
                    </div>

                    {qty === 0 ? (
                      <button
                        onClick={() => updateCart(item, 1)}
                        className="flex items-center gap-1 bg-[#0F7A3A] hover:bg-[#0b5e2c] text-white text-xs font-bold px-3.5 py-2 rounded-xl transition active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" /> Tambah
                      </button>
                    ) : (
                      <div className="flex items-center gap-2.5 bg-[#E8FFD7] px-2 py-1 rounded-xl border border-[#b2df8a]">
                        <button
                          onClick={() => updateCart(item, -1)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-[#0F7A3A] font-bold shadow-xs"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-extrabold text-sm text-[#0F7A3A] min-w-[16px] text-center">
                          {qty}
                        </span>
                        <button
                          onClick={() => updateCart(item, 1)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0F7A3A] text-white font-bold shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* FLOATING CART BAR */}
      {totalItems > 0 && (
        <div className="fixed bottom-4 inset-x-0 z-40 px-4">
          <div className="max-w-2xl mx-auto">
            <button
              onClick={() => setIsCheckoutOpen(true)}
              className="w-full bg-[#0F7A3A] hover:bg-[#0b5e2c] text-white rounded-2xl p-4 shadow-xl flex items-center justify-between transition active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-xl relative">
                  <ShoppingBag className="w-5 h-5" />
                  <span className="absolute -top-1.5 -right-1.5 bg-[#E8FFD7] text-[#0F7A3A] text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                </div>
                <div className="text-left">
                  <p className="text-xs text-[#E8FFD7]">Total Pesanan</p>
                  <p className="font-extrabold text-base">
                    {currency === "LE" ? `${totalPrice} LE` : `${totalPrice}K IDR`}
                  </p>
                </div>
              </div>
              <span className="font-bold text-sm bg-white text-[#0F7A3A] px-4 py-2 rounded-xl">
                Checkout &rarr;
              </span>
            </button>
          </div>
        </div>
      )}

      {/* MODAL CHECKOUT */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="font-extrabold text-lg text-[#0F7A3A]">Konfirmasi Pesanan</h2>
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCheckoutWhatsApp} className="space-y-4 mt-4">
              {/* Ringkasan Item */}
              <div className="bg-[#f4ffeb] p-3 rounded-2xl border border-[#cbeaa8] space-y-2 max-h-40 overflow-y-auto">
                {cartList.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{item.nama}</span>{" "}
                      <span className="text-slate-500">({item.varian})</span>
                      <span className="font-bold text-[#0F7A3A] ml-1">x{item.qty}</span>
                    </div>
                    <span className="font-bold text-slate-800">
                      {currency === "LE"
                        ? `${Number(item.harga_le) * item.qty} LE`
                        : `${Number(item.harga_idr) * item.qty}K`}
                    </span>
                  </div>
                ))}
              </div>

              {/* Nama Pemesan */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Pemesan *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Masukkan nama Anda"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0F7A3A]"
                />
              </div>

              {/* Pilihan Layanan */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Jenis Layanan *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "Delivery", icon: Bike, label: "Delivery" },
                    { id: "Take away", icon: Store, label: "Take Away" },
                    { id: "Dine in", icon: Utensils, label: "Dine In" },
                  ].map((srv) => {
                    const Icon = srv.icon;
                    const active = orderType === srv.id;
                    return (
                      <button
                        type="button"
                        key={srv.id}
                        onClick={() => setOrderType(srv.id)}
                        className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-bold transition ${
                          active
                            ? "bg-[#E8FFD7] border-[#0F7A3A] text-[#0F7A3A]"
                            : "bg-white border-slate-200 text-slate-600"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {srv.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Alamat atau Nomor Meja */}
              {orderType !== "Take away" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {orderType === "Delivery" ? "Alamat Pengiriman *" : "Nomor Meja *"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={
                      orderType === "Delivery"
                        ? "Contoh: Hay Sabi, Blok 12, Lantai 3"
                        : "Contoh: Meja 04"
                    }
                    value={addressOrTable}
                    onChange={(e) => setAddressOrTable(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0F7A3A]"
                  />
                </div>
              )}

              {/* Metode Pembayaran */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Metode Pembayaran *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["Cash", "QRIS", "Transfer BSI"].map((method) => (
                    <button
                      type="button"
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2 px-2 rounded-xl border text-xs font-bold transition ${
                        paymentMethod === method
                          ? "bg-[#0F7A3A] border-[#0F7A3A] text-white"
                          : "bg-white border-slate-200 text-slate-600"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* Catatan Pesanan */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Catatan Tambahan (Rasa Nasi Goreng/Mie, Level Pedas, dll)
                </label>
                <textarea
                  rows={2}
                  placeholder="Contoh: Nasi goreng pedas, ayam bagian paha, es teh manis..."
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0F7A3A]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#0F7A3A] hover:bg-[#0b5e2c] text-white font-extrabold py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-lg transition"
              >
                <Send className="w-4 h-4" />
                Kirim Pesanan ke WhatsApp ({currency === "LE" ? `${totalPrice} LE` : `${totalPrice}K`})
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}