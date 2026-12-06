"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ShoppingBag,
  Plus,
  Minus,
  Search,
  X,
  Send,
  Store,
  Bike,
  Utensils,
  Clock,
  MapPin,
  Copy,
  Check,
  Download,
  Sparkles,
  Flame,
  Coffee,
  Fish,
  Drumstick,
  Soup,
  UtensilsCrossed,
  ZoomIn,
  AlertCircle,
} from "lucide-react";

const API_URL =
  "https://script.google.com/macros/s/AKfycbyo4AvGAW9tU9tU_5G88VQU8XtPiiU4Fqyi46NPPKEh4vN002VPfEfvcvF3dTpLnd_9/exec";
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

// Definisi Opsi Varian Instan (Pop-up)
const VARIANT_OPTIONS: Record<
  string,
  { title: string; options: { label: string; desc: string }[] }
> = {
  nasgor: {
    title: "Pilih Rasa Nasi Goreng *",
    options: [
      {
        label: "China",
        desc: "Nasi goreng tanpa saos dan kecap, rasanya gurih dan tidak pedas",
      },
      {
        label: "Kampung",
        desc: "Nasi goreng original dengan racikan khas Surabaya Resto",
      },
      {
        label: "Pedas",
        desc: "Nasi goreng original dengan tambahan rasa pedas yang menggugah selera dan bikin nagih",
      },
    ],
  },
  mie: {
    title: "Pilih Jenis Mie *",
    options: [
      {
        label: "Mie Mamak",
        desc: "Mie kwetiau dengan rasa gurih yang menggugah selera",
      },
      {
        label: "Mie Bonek",
        desc: "Mie kwetiau dengan rasa pedas yang khas dan tetap gurih",
      },
      {
        label: "Indomie",
        desc: "Indomie dengan bumbu racikan khas Surabaya Resto",
      },
    ],
  },
  ikan: {
    title: "Pilih Olahan Ikan *",
    options: [
      {
        label: "Goreng",
        desc: "Ikan digoreng renyah dengan bumbu kuning khas Nusantara",
      },
      {
        label: "Bakar",
        desc: "Ikan dibakar dengan olesan bumbu kecap rempah meresap",
      },
    ],
  },
};

// Otomatis ubah link Google Drive biasa jadi gambar yang cepat dimuat
function getDirectImageUrl(url?: string): string {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  const match =
    trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `https://lh3.googleusercontent.com/d/${match[1]}=w500`;
  }
  return trimmed;
}

// Placeholder ikon sesuai kategori jika foto belum diupload
function CategoryPlaceholder({ kategori }: { kategori: string }) {
  const k = (kategori || "").toLowerCase();
  if (k.includes("ayam"))
    return <Drumstick className="w-8 h-8 text-[#0F7A3A]/50" />;
  if (k.includes("ikan")) return <Fish className="w-8 h-8 text-[#0F7A3A]/50" />;
  if (k.includes("nasi"))
    return <Flame className="w-8 h-8 text-[#0F7A3A]/50" />;
  if (k.includes("mie")) return <Soup className="w-8 h-8 text-[#0F7A3A]/50" />;
  if (k.includes("minuman"))
    return <Coffee className="w-8 h-8 text-[#0F7A3A]/50" />;
  return <UtensilsCrossed className="w-8 h-8 text-[#0F7A3A]/50" />;
}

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
  opsi_varian?: string;
  rekomendasi?: boolean | string;
}

interface ConfigData {
  status_toko?: string;
  jam_buka?: string;
  info_promo?: string;
  bank_nama?: string;
  bank_norek?: string;
  bank_an?: string;
  min_free_ongkir?: number | string;
  ongkir_sabi?: number | string;
}

interface CartItem {
  cartKey: string;
  item: MenuItem;
  varianDipilih: string;
  catatanItem: string;
  qty: number;
}

export default function OrderPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [config, setConfig] = useState<ConfigData>({
    status_toko: "BUKA",
    jam_buka: "11:00 - 20:00",
    info_promo: "Gratis Tausil Area Hay Sabi min. 150 LE! (< 150 LE ongkir 5 LE)",
    bank_nama: "BSI",
    bank_norek: "7200147458",
    bank_an: "Fatkhur Rohman",
    min_free_ongkir: 150,
    ongkir_sabi: 5,
  });

  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [currency, setCurrency] = useState<"LE" | "IDR">("LE");
  const [cart, setCart] = useState<Record<string, CartItem>>({});

  // Modal States
  const [activeVariantItem, setActiveVariantItem] = useState<MenuItem | null>(null);
  const [selectedVariantOpt, setSelectedVariantOpt] = useState("");
  const [itemNoteInput, setItemNoteInput] = useState("");
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string } | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [copiedRek, setCopiedRek] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Data Pemesan
  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState<"Delivery" | "Take away" | "Dine in">("Delivery");
  const [deliveryArea, setDeliveryArea] = useState<"Hay Sabi" | "Luar Hay Sabi">("Hay Sabi");
  const [addressInput, setAddressInput] = useState("");
  const [mapsLink, setMapsLink] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [dineInArea, setDineInArea] = useState<"Luar (Reguler)" | "Ruang VIP">("Luar (Reguler)");
  const [dineInGuests, setDineInGuests] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "QRIS" | "Transfer BSI">("Cash");
  const [orderNotes, setOrderNotes] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(API_URL);
        const data = await res.json();
        if (Array.isArray(data)) {
          setMenuItems(data);
        } else {
          if (data.menu) setMenuItems(data.menu);
          if (data.config) setConfig((prev) => ({ ...prev, ...data.config }));
        }
      } catch (err) {
        console.error("Gagal memuat data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const isStoreOpen = String(config.status_toko || "BUKA").toUpperCase() === "BUKA";
  const minFreeOngkir = Number(config.min_free_ongkir) || 150;
  const ongkirSabiLE = Number(config.ongkir_sabi) || 5;

  const recommendedItems = useMemo(() => {
    return menuItems.filter(
      (item) => String(item.rekomendasi).toUpperCase() === "TRUE"
    );
  }, [menuItems]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: menuItems.length };
    CATEGORIES.slice(1).forEach((cat) => {
      counts[cat] = menuItems.filter(
        (item) => item.kategori?.toLowerCase() === cat.toLowerCase()
      ).length;
    });
    return counts;
  }, [menuItems]);

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      const matchCat =
        selectedCategory === "Semua" ||
        item.kategori?.toLowerCase() === selectedCategory.toLowerCase();
      const matchSearch =
        item.nama?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.varian?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.deskripsi?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  // Buka Pop-up Varian / Catatan Item
  const openItemModal = (item: MenuItem) => {
    setActiveVariantItem(item);
    setSelectedVariantOpt("");
    setItemNoteInput("");
  };

  const confirmAddToCart = () => {
    if (!activeVariantItem) return;
    const optKey = (activeVariantItem.opsi_varian || "").toLowerCase().trim();
    const hasOptions = Boolean(VARIANT_OPTIONS[optKey]);

    if (hasOptions && !selectedVariantOpt) {
      alert("Silakan pilih salah satu varian terlebih dahulu.");
      return;
    }

    const finalVariant = hasOptions
      ? `${activeVariantItem.varian && activeVariantItem.varian !== "Pilih Rasa" && activeVariantItem.varian !== "Pilih Jenis Mie" ? activeVariantItem.varian + " - " : ""}${selectedVariantOpt}`
      : activeVariantItem.varian || "Reguler";

    const cleanNote = itemNoteInput.trim();
    const cartKey = `${activeVariantItem.id}__${finalVariant}__${cleanNote}`;

    setCart((prev) => {
      const existing = prev[cartKey];
      return {
        ...prev,
        [cartKey]: {
          cartKey,
          item: activeVariantItem,
          varianDipilih: finalVariant,
          catatanItem: cleanNote,
          qty: (existing?.qty || 0) + 1,
        },
      };
    });

    setActiveVariantItem(null);
  };

  const updateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) => {
      const existing = prev[cartKey];
      if (!existing) return prev;
      const newQty = existing.qty + delta;
      if (newQty <= 0) {
        const updated = { ...prev };
        delete updated[cartKey];
        return updated;
      }
      return {
        ...prev,
        [cartKey]: { ...existing, qty: newQty },
      };
    });
  };

  const getItemTotalQty = (itemId: string) => {
    return Object.values(cart)
      .filter((c) => c.item.id === itemId)
      .reduce((sum, c) => sum + c.qty, 0);
  };

  const cartList = Object.values(cart);
  const totalItems = cartList.reduce((sum, c) => sum + c.qty, 0);
  const subtotalLE = cartList.reduce(
    (sum, c) => sum + Number(c.item.harga_le) * c.qty,
    0
  );
  const subtotalIDR = cartList.reduce(
    (sum, c) => sum + Number(c.item.harga_idr) * c.qty,
    0
  );

  // Hitung Ongkir Delivery Area Hay Sabi
  const ongkirLE =
    orderType === "Delivery" && deliveryArea === "Hay Sabi"
      ? subtotalLE >= minFreeOngkir
        ? 0
        : ongkirSabiLE
      : 0;
  const ongkirIDR = ongkirLE > 0 ? 2 : 0; // Estimasi ~2K IDR untuk 5 LE

  const finalTotalLE = subtotalLE + ongkirLE;
  const finalTotalIDR = subtotalIDR + ongkirIDR;
  const totalTransferIDR = Math.round((finalTotalLE / 2.6) * 1000);
const formatRupiah = (angka: number) => `Rp ${angka.toLocaleString("id-ID")}`;

  const formatPrice = (le: number, idr: number) =>
    currency === "LE" ? `${le} LE` : `${idr}K IDR`;

  const handleCopyRek = () => {
    navigator.clipboard.writeText(String(config.bank_norek || "7200147458"));
    setCopiedRek(true);
    setTimeout(() => setCopiedRek(false), 2000);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return alert("Mohon isi nama pemesan.");
    if (orderType === "Delivery" && !addressInput.trim())
      return alert("Mohon isi alamat pengiriman.");
    if (orderType === "Take away" && !pickupTime.trim())
      return alert("Mohon isi perkiraan jam pengambilan.");

    setIsSubmitting(true);

    let detailLokasi = "";
   if (orderType === "Delivery") {
  detailLokasi = `${deliveryArea} - ${addressInput}${
    mapsLink.trim()
      ? ` | Maps: ${mapsLink.trim()}`
      : " (Mohon kirim Shareloc di WA)"
  }`;
    } else if (orderType === "Take away") {
      detailLokasi = `Ambil di Jl. Thoha Dinari No. 26 (Jam ${pickupTime})`;
    } else {
      detailLokasi = `Dine In ${dineInArea}${dineInGuests ? ` (${dineInGuests} orang)` : ""}`;
    }

    const rincianLines = cartList.map((c, idx) => {
      const unitPrice =
        currency === "LE" ? Number(c.item.harga_le) : Number(c.item.harga_idr);
      const sub = unitPrice * c.qty;
      const priceLabel = currency === "LE" ? `${sub} LE` : `${sub}K`;
      const noteText = c.catatanItem ? `\n   _Catatan: ${c.catatanItem}_` : "";
      return `${idx + 1}. *${c.item.nama}* (${c.varianDipilih}) x${c.qty} = ${priceLabel}${noteText}`;
    });

    // 1. Kirim data ke Google Sheets (Tab Pesanan & Item_Terjual)
    try {
      await fetch(API_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          customerName,
          orderType,
          detailLokasi,
          paymentMethod,
          currency,
          rincianText: cartList
            .map(
              (c) =>
                `${c.item.nama} (${c.varianDipilih}) x${c.qty}${c.catatanItem ? ` [${c.catatanItem}]` : ""}`
            )
            .join(", "),
          subtotal: currency === "LE" ? subtotalLE : subtotalIDR,
          ongkir: currency === "LE" ? ongkirLE : ongkirIDR,
          totalBayar: currency === "LE" ? finalTotalLE : finalTotalIDR,
          orderNotes,
          items: cartList.map((c) => ({
            nama: c.item.nama,
            varianDipilih: c.varianDipilih,
            qty: c.qty,
          })),
        }),
      });
    } catch (err) {
      console.error("Log sheet error:", err);
    }

    // 2. Susun Pesan WhatsApp
    let msg = `*PESANAN BARU - SURABAYA RESTO*\n`;
    msg += `----------------------------------\n`;
    msg += `*Nama:* ${customerName}\n`;
    msg += `*Layanan:* ${orderType}\n`;
    msg += `*Detail:* ${detailLokasi}\n`;
    msg += `*Pembayaran:* ${paymentMethod}\n`;
    msg += `*Mata Uang:* ${currency === "LE" ? "Pound Mesir (LE)" : "Rupiah (IDR)"}\n`;
    msg += `----------------------------------\n\n`;
    msg += `*Rincian Pesanan:*\n${rincianLines.join("\n")}\n\n`;
    msg += `----------------------------------\n`;
    msg += `*Subtotal:* ${formatPrice(subtotalLE, subtotalIDR)}\n`;

    if (orderType === "Delivery") {
      if (deliveryArea === "Hay Sabi") {
        msg += `*Tausil (Hay Sabi):* ${ongkirLE === 0 ? "GRATIS" : formatPrice(ongkirLE, ongkirIDR)}\n`;
      } else {
        msg += `*Tausil (Luar Hay Sabi):* Konfirmasi Admin\n`;
      }
    }

    msg += `*TOTAL BAYAR: ${formatPrice(finalTotalLE, finalTotalIDR)}*\n`;
    if (orderNotes.trim()) msg += `*Catatan Umum:* ${orderNotes}\n`;
    msg += `\nTerima kasih! 🙏`;

    setIsSubmitting(false);
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,
      "_blank"
    );
  };

  return (
    <div className="min-h-screen bg-[#E8FFD7] text-slate-900 pb-28 font-sans">
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-[#0F7A3A] text-white shadow-md">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/logo.png"
              alt="Surabaya Resto"
              className="w-11 h-11 rounded-full bg-white p-0.5 object-cover shadow-sm shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base sm:text-lg leading-tight truncate">
                  Surabaya Resto
                </h1>
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                    isStoreOpen
                      ? "bg-[#E8FFD7] text-[#0F7A3A]"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {isStoreOpen ? "● BUKA" : "● TUTUP"}
                </span>
              </div>
              <p className="text-[11px] text-[#E8FFD7] flex items-center gap-1 truncate mt-0.5">
                <MapPin className="w-3 h-3 shrink-0" /> Jl. Thoha Dinari No. 26 •{" "}
                <Clock className="w-3 h-3 shrink-0 ml-0.5" /> {config.jam_buka}
              </p>
            </div>
          </div>

          {/* Toggle Mata Uang LE / IDR */}
          <div className="flex items-center bg-[#095427] p-1 rounded-full text-xs font-bold shrink-0">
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
              placeholder="Cari ayam geprek, nasi goreng, mie, es teh..."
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

      <main className="max-w-2xl mx-auto px-4 pt-4 space-y-5">
        {/* BANNER INFO & PROMO */}
        {!isStoreOpen ? (
          <div className="bg-red-50 border border-red-200 text-red-800 p-3.5 rounded-2xl flex items-center gap-3 shadow-xs">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <div className="text-xs">
              <p className="font-bold">Surabaya Resto sedang TUTUP sementara.</p>
              <p>Jam operasional harian: {config.jam_buka}.</p>
            </div>
          </div>
        ) : (
          config.info_promo && (
            <div className="bg-white border border-[#b8e298] p-3 rounded-2xl flex items-center gap-3 shadow-xs">
              <div className="bg-[#E8FFD7] p-2 rounded-xl text-[#0F7A3A] shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                {config.info_promo}
              </p>
            </div>
          )
        )}

        {/* MENU TERLARIS / REKOMENDASI (Horizontal Scroll) */}
        {!loading &&
          selectedCategory === "Semua" &&
          !searchQuery &&
          recommendedItems.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="font-extrabold text-sm text-[#0F7A3A] flex items-center gap-1.5">
                  <Flame className="w-4 h-4 fill-[#0F7A3A]" /> Menu Terlaris
                </h2>
                <span className="text-[11px] text-slate-500">Geser &rarr;</span>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                {recommendedItems.map((item) => {
                  const imgUrl = getDirectImageUrl(item.gambar);
                  return (
                    <div
                      key={`rec-${item.id}`}
                      className="w-44 shrink-0 bg-white rounded-2xl p-2.5 shadow-sm border border-[#cbeaa8] flex flex-col justify-between gap-2"
                    >
                      <div
                        onClick={() =>
                          imgUrl && setLightboxImg({ src: imgUrl, title: item.nama })
                        }
                        className="w-full h-28 rounded-xl bg-[#f4ffeb] overflow-hidden flex items-center justify-center relative cursor-pointer"
                      >
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={item.nama}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <CategoryPlaceholder kategori={item.kategori} />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-xs text-slate-900 line-clamp-1">
                          {item.nama}
                        </p>
                        <p className="text-[10px] text-slate-500 line-clamp-1">
                          {item.varian}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-extrabold text-xs text-[#0F7A3A]">
                          {formatPrice(item.harga_le, item.harga_idr)}
                        </span>
                        <button
                          onClick={() => openItemModal(item)}
                          className="bg-[#0F7A3A] text-white p-1.5 rounded-lg hover:bg-[#0b5e2c]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

        {/* DAFTAR MENU UTAMA */}
        <section>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-white/70 h-28 rounded-2xl animate-pulse"
                />
              ))}
            </div>
          ) : filteredMenu.length === 0 ? (
            <div className="text-center py-12 bg-white/80 rounded-2xl border border-[#c5e8ab]">
              <p className="text-slate-600 font-medium text-sm">
                Menu tidak ditemukan.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredMenu.map((item) => {
                const imgUrl = getDirectImageUrl(item.gambar);
                const totalQty = getItemTotalQty(item.id);
                const hasVariantModal = Boolean(
                  VARIANT_OPTIONS[(item.opsi_varian || "").toLowerCase().trim()]
                );

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl p-3 shadow-sm border border-[#cbeaa8] flex gap-3 items-stretch"
                  >
                    {/* Foto / Placeholder Kiri */}
                    <div
                      onClick={() =>
                        imgUrl && setLightboxImg({ src: imgUrl, title: item.nama })
                      }
                      className={`w-24 h-24 rounded-xl bg-[#f4ffeb] border border-[#e0f5ce] shrink-0 overflow-hidden flex items-center justify-center relative ${
                        imgUrl ? "cursor-pointer group" : ""
                      }`}
                    >
                      {imgUrl ? (
                        <>
                          <img
                            src={imgUrl}
                            alt={item.nama}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute bottom-1 right-1 bg-black/50 text-white p-1 rounded-md opacity-80">
                            <ZoomIn className="w-3 h-3" />
                          </div>
                        </>
                      ) : (
                        <CategoryPlaceholder kategori={item.kategori} />
                      )}
                    </div>

                    {/* Info Menu Kanan */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#E8FFD7] text-[#0F7A3A] mb-1">
                          {item.varian || item.kategori}
                        </span>
                        <h3 className="font-bold text-slate-900 text-sm leading-snug">
                          {item.nama}
                        </h3>
                        {item.deskripsi && (
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                            {item.deskripsi}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2 mt-1">
                        <div>
                          <span className="font-extrabold text-[#0F7A3A] text-sm">
                            {formatPrice(item.harga_le, item.harga_idr)}
                          </span>
                          <span className="text-[10px] text-slate-400 ml-1">
                            (
                            {currency === "LE"
                              ? `${item.harga_idr}K`
                              : `${item.harga_le} LE`}
                            )
                          </span>
                        </div>

                        <button
                          onClick={() => openItemModal(item)}
                          className="flex items-center gap-1 bg-[#0F7A3A] hover:bg-[#0b5e2c] text-white text-xs font-bold px-3 py-1.5 rounded-xl transition active:scale-95 relative"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {hasVariantModal ? "Pilih" : "Tambah"}
                          {totalQty > 0 && (
                            <span className="ml-1 bg-[#E8FFD7] text-[#0F7A3A] text-[10px] font-extrabold px-1.5 rounded-full">
                              {totalQty}
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* FLOATING CART BAR */}
      {totalItems > 0 && (
        <div className="fixed bottom-4 inset-x-0 z-40 px-4">
          <div className="max-w-2xl mx-auto">
            <button
              onClick={() => setIsCheckoutOpen(true)}
              className="w-full bg-[#0F7A3A] hover:bg-[#0b5e2c] text-white rounded-2xl p-3.5 shadow-xl flex items-center justify-between transition active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-xl relative">
                  <ShoppingBag className="w-5 h-5" />
                  <span className="absolute -top-1.5 -right-1.5 bg-[#E8FFD7] text-[#0F7A3A] text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                </div>
                <div className="text-left">
                  <p className="text-[11px] text-[#E8FFD7]">Total Pesanan</p>
                  <p className="font-extrabold text-sm sm:text-base">
                    {formatPrice(subtotalLE, subtotalIDR)}
                  </p>
                </div>
              </div>
              <span className="font-bold text-xs sm:text-sm bg-white text-[#0F7A3A] px-4 py-2 rounded-xl">
                Checkout &rarr;
              </span>
            </button>
          </div>
        </div>
      )}

      {/* POP-UP LIGHTBOX FOTO */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl overflow-hidden max-w-md w-full shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <p className="font-bold text-sm text-slate-800">
                {lightboxImg.title}
              </p>
              <button
                onClick={() => setLightboxImg(null)}
                className="p-1 rounded-full bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightboxImg.src}
              alt={lightboxImg.title}
              className="w-full max-h-[70vh] object-contain bg-slate-50"
            />
          </div>
        </div>
      )}

      {/* POP-UP VARIAN INSTAN & CATATAN PER ITEM (BOTTOM SHEET) */}
      {activeVariantItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl max-h-[88vh] overflow-y-auto p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="font-extrabold text-base text-[#0F7A3A]">
                  {activeVariantItem.nama}
                </h2>
                <p className="text-xs text-slate-500">
                  {activeVariantItem.varian} •{" "}
                  <span className="font-bold text-[#0F7A3A]">
                    {formatPrice(
                      activeVariantItem.harga_le,
                      activeVariantItem.harga_idr
                    )}
                  </span>
                </p>
              </div>
              <button
                onClick={() => setActiveVariantItem(null)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Pilihan Varian jika ada */}
            {VARIANT_OPTIONS[
              (activeVariantItem.opsi_varian || "").toLowerCase().trim()
            ] && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-800">
                  {
                    VARIANT_OPTIONS[
                      (activeVariantItem.opsi_varian || "").toLowerCase().trim()
                    ].title
                  }
                </p>
                {VARIANT_OPTIONS[
                  (activeVariantItem.opsi_varian || "").toLowerCase().trim()
                ].options.map((opt) => {
                  const selected = selectedVariantOpt === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setSelectedVariantOpt(opt.label)}
                      className={`w-full text-left p-3 rounded-2xl border transition ${
                        selected
                          ? "bg-[#E8FFD7] border-[#0F7A3A] ring-1 ring-[#0F7A3A]"
                          : "bg-white border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-900">
                          {opt.label}
                        </span>
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            selected
                              ? "border-[#0F7A3A] bg-[#0F7A3A]"
                              : "border-slate-300"
                          }`}
                        >
                          {selected && (
                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Catatan Khusus Per Item */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Catatan untuk Menu Ini (Opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: Bagian paha, sambal dipisah, tidak pakai kecap..."
                value={itemNoteInput}
                onChange={(e) => setItemNoteInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#0F7A3A]"
              />
            </div>

            <button
              type="button"
              onClick={confirmAddToCart}
              className="w-full bg-[#0F7A3A] hover:bg-[#0b5e2c] text-white font-extrabold py-3 rounded-2xl text-sm shadow-md transition"
            >
              + Masukkan ke Keranjang (
              {formatPrice(
                activeVariantItem.harga_le,
                activeVariantItem.harga_idr
              )}
              )
            </button>
          </div>
        </div>
      )}

      {/* MODAL CHECKOUT */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="font-extrabold text-lg text-[#0F7A3A]">
                Konfirmasi Pesanan
              </h2>
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCheckout} className="space-y-4 mt-4">
              {/* Ringkasan Keranjang (Bisa +/- Qty di sini) */}
              <div className="bg-[#f4ffeb] p-3 rounded-2xl border border-[#cbeaa8] space-y-2.5 max-h-48 overflow-y-auto">
                {cartList.map((c) => (
                  <div
                    key={c.cartKey}
                    className="flex justify-between items-center gap-2 text-xs border-b border-[#d8f0c0] last:border-0 pb-2 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-800 truncate">
                        {c.item.nama}
                      </p>
                      <p className="text-[11px] text-slate-600">
                        {c.varianDipilih}
                      </p>
                      {c.catatanItem && (
                        <p className="text-[10px] italic text-[#0F7A3A]">
                          Catatan: {c.catatanItem}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCartQty(c.cartKey, -1)}
                        className="w-6 h-6 rounded-lg bg-white border border-[#b2df8a] text-[#0F7A3A] flex items-center justify-center font-bold"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-extrabold text-xs w-4 text-center">
                        {c.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(c.cartKey, 1)}
                        className="w-6 h-6 rounded-lg bg-[#0F7A3A] text-white flex items-center justify-center font-bold"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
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
                    { id: "Delivery" as const, icon: Bike, label: "Delivery" },
                    { id: "Take away" as const, icon: Store, label: "Take Away" },
                    { id: "Dine in" as const, icon: Utensils, label: "Dine In" },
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

              {/* DETAIL SESUAI LAYANAN */}
              {orderType === "Delivery" && (
                <div className="space-y-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Area Pengantaran *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(["Hay Sabi", "Luar Hay Sabi"] as const).map((area) => (
                        <button
                          key={area}
                          type="button"
                          onClick={() => setDeliveryArea(area)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                            deliveryArea === area
                              ? "bg-[#0F7A3A] border-[#0F7A3A] text-white"
                              : "bg-white border-slate-200 text-slate-600"
                          }`}
                        >
                          {area}
                        </button>
                      ))}
                    </div>
                  </div>

                  {deliveryArea === "Hay Sabi" ? (
                    <p className="text-[11px] text-[#0F7A3A] font-medium bg-[#E8FFD7] px-3 py-2 rounded-xl">
                      {subtotalLE >= minFreeOngkir
                        ? `🎉 Selamat! Pesanan Anda ≥ ${minFreeOngkir} LE — GRATIS Tausil area Hay Sabi.`
                        : `ℹ️ Ongkir Tausil Hay Sabi: ${ongkirSabiLE} LE (Gratis jika belanja ≥ ${minFreeOngkir} LE).`}
                    </p>
                  ) : (
                    <p className="text-[11px] text-amber-800 font-medium bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
                      ⚠️ Surabaya Resto fokus melayani area Hay Sabi. Untuk luar Hay Sabi terdapat minimal order — silakan konfirmasi ke admin via WhatsApp.
                    </p>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Alamat Lengkap Pengiriman *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Hay Sabi, Jl. Thoha Dinari No. 10, Lantai 3"
                      value={addressInput}
                      onChange={(e) => setAddressInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#0F7A3A]"
                    />
                  </div>
                </div>
              )}

              {orderType === "Take away" && (
                <div className="space-y-3 bg-[#f4ffeb] p-3 rounded-2xl border border-[#cbeaa8]">
                  <div className="text-xs text-slate-700">
                    <span className="font-bold text-[#0F7A3A] block">
                      📍 Lokasi Pengambilan:
                    </span>
                    Surabaya Resto — Jl. Thoha Dinari No. 26, Hay Sabi
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Jam Pengambilan *
                    </label>
                    <input
                      type="time"
                      required
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#0F7A3A]"
                    />
                  </div>
                </div>
              )}

              {orderType === "Dine in" && (
                <div className="space-y-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Pilih Area Tempat Duduk *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(["Luar (Reguler)", "Ruang VIP"] as const).map((spot) => (
                        <button
                          key={spot}
                          type="button"
                          onClick={() => setDineInArea(spot)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                            dineInArea === spot
                              ? "bg-[#0F7A3A] border-[#0F7A3A] text-white"
                              : "bg-white border-slate-200 text-slate-600"
                          }`}
                        >
                          {spot}
                        </button>
                      ))}
                    </div>
                  </div>

                  {dineInArea === "Ruang VIP" && (
                    <p className="text-[11px] text-amber-800 font-medium bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
                      ⭐ Ketentuan Ruang VIP: Minimal 5 orang untuk dine in di Ruang VIP.
                    </p>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Jumlah Orang / Jam Kedatangan (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder={
                        dineInArea === "Ruang VIP"
                          ? "Contoh: 6 orang, jam 13.00"
                          : "Contoh: 2 orang / Meja 04"
                      }
                      value={dineInGuests}
                      onChange={(e) => setDineInGuests(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#0F7A3A]"
                    />
                  </div>
                </div>
              )}

              {/* Metode Pembayaran */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Metode Pembayaran *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Cash", "QRIS", "Transfer BSI"] as const).map((method) => (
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

                {/* Info Otomatis Transfer BSI */}
                {paymentMethod === "Transfer BSI" && (
                  <div className="mt-2.5 bg-[#f4ffeb] border border-[#b8e298] p-3 rounded-2xl flex items-center justify-between gap-2">
                    <div className="text-xs">
                      <p className="font-bold text-[#0F7A3A]">
                        Bank {config.bank_nama || "BSI"}
                      </p>
                      <p className="font-extrabold text-base text-slate-900 tracking-wide">
                        {config.bank_norek || "7200147458"}
                      </p>
                      <p className="text-[11px] text-slate-600">
                        a.n. {config.bank_an || "Fatkhur Rohman"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyRek}
                      className="flex items-center gap-1 bg-white border border-[#0F7A3A] text-[#0F7A3A] text-xs font-bold px-3 py-2 rounded-xl shrink-0"
                    >
                      {copiedRek ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Salin
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Info Otomatis QRIS */}
                {paymentMethod === "QRIS" && (
                  <div className="mt-2.5 bg-[#f4ffeb] border border-[#b8e298] p-3 rounded-2xl text-center space-y-2">
                    <p className="text-xs font-bold text-[#0F7A3A]">
                      Scan QRIS Surabaya Resto
                    </p>
                    <img
                      src="/qris.png"
                      alt="QRIS Surabaya Resto"
                      className="w-48 h-48 mx-auto rounded-xl bg-white p-1.5 object-contain border border-slate-200"
                    />
                    <a
                      href="/qris.png"
                      download="QRIS-Surabaya-Resto.png"
                      className="inline-flex items-center gap-1.5 bg-white border border-[#0F7A3A] text-[#0F7A3A] text-xs font-bold px-3.5 py-1.5 rounded-xl"
                    >
                      <Download className="w-3.5 h-3.5" /> Unduh Gambar QRIS
                    </a>
                  </div>
                )}
              </div>

              {/* Catatan Umum */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Catatan Tambahan (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0F7A3A]"
                />
              </div>

              {/* Rincian Total */}
              <div className="border-t border-slate-100 pt-3 space-y-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotalLE, subtotalIDR)}</span>
                </div>
                {orderType === "Delivery" && (
                  <div className="flex justify-between text-slate-600">
                    <span>Tausil ({deliveryArea})</span>
                    <span className="font-bold text-[#0F7A3A]">
                      {deliveryArea === "Luar Hay Sabi"
                        ? "Tanya Admin"
                        : ongkirLE === 0
                        ? "GRATIS"
                        : formatPrice(ongkirLE, ongkirIDR)}
                    </span>
                  </div>
                )}
 <div className="flex justify-between font-extrabold text-sm text-slate-900 pt-1">
                  <span>Total Bayar</span>
                  <span className="text-[#0F7A3A]">
                    {paymentMethod === "QRIS" || paymentMethod === "Transfer BSI"
                      ? `${formatRupiah(totalTransferIDR)} (${finalTotalLE} LE)`
                      : formatPrice(finalTotalLE, finalTotalIDR)}
                  </span>
                </div>
                {(paymentMethod === "QRIS" || paymentMethod === "Transfer BSI") && (
                  <p className="text-[11px] text-right text-slate-500">
                    *Rate {paymentMethod}: {finalTotalLE} LE ÷ 2,6
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isStoreOpen}
                className="w-full bg-[#0F7A3A] hover:bg-[#0b5e2c] disabled:bg-slate-400 text-white font-extrabold py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-lg transition"
              >
                <Send className="w-4 h-4" />
                {isSubmitting
                  ? "Mencatat Pesanan..."
                  : `Kirim Pesanan ke WhatsApp (${
                      paymentMethod === "QRIS" || paymentMethod === "Transfer BSI"
                        ? formatRupiah(totalTransferIDR)
                        : formatPrice(finalTotalLE, finalTotalIDR)
                    })`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
