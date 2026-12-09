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
  Globe,
  ChevronDown,
  Award,
  Users,
  ArrowRight,
  CheckCircle2,
  Info,
} from "lucide-react";

const API_URL =
  "https://script.google.com/macros/s/AKfycbyo4AvGAW9tU9tU_5G88VQU8XtPiiU4Fqyi46NPPKEh4vN002VPfEfvcvF3dTpLnd_9/exec";
const WHATSAPP_NUMBER = "201501974537";

type Lang = "id" | "en" | "ar";

const CATEGORIES = [
  "Semua",
  "Ayam",
  "Ikan",
  "Aneka Nasi Goreng",
  "Aneka Mie",
  "Menu Spesial",
  "Minuman",
];

const CATEGORY_LABELS: Record<string, Record<Lang, string>> = {
  Semua: { id: "Semua", en: "All", ar: "الكل" },
  Ayam: { id: "Ayam", en: "Chicken", ar: "دجاج" },
  Ikan: { id: "Ikan", en: "Fish", ar: "سمك" },
  "Aneka Nasi Goreng": {
    id: "Aneka Nasi Goreng",
    en: "Fried Rice",
    ar: "أرز مقلي",
  },
  "Aneka Mie": { id: "Aneka Mie", en: "Noodles", ar: "نودلز" },
  "Menu Spesial": { id: "Menu Spesial", en: "Special Menu", ar: "قائمة خاصة" },
  Minuman: { id: "Minuman", en: "Drinks", ar: "مشروبات" },
};

const CATERING_HISTORY: {
  title: Record<Lang, string>;
  detail: Record<Lang, string>;
}[] = [
  {
    title: {
      id: "Acara Perkemahan Pramuka di Obour",
      en: "Scout Camping Event in Obour",
      ar: "مخيم الكشافة في العبور",
    },
    detail: {
      id: "200 porsi Nasi Ayam Bakar 1/4",
      en: "200 portions of 1/4 Grilled Chicken with Rice",
      ar: "200 وجبة أرز مع ربع دجاج مشوي",
    },
  },
  {
    title: {
      id: "Acara Wisuda",
      en: "Graduation Ceremony",
      ar: "حفل التخرج",
    },
    detail: {
      id: "300 porsi Nasi Ayam Goreng 1/4 + Tempe Bacem",
      en: "300 portions of 1/4 Fried Chicken with Rice + Sweet Braised Tempeh",
      ar: "300 وجبة أرز مع ربع دجاج مقلي + تمبيه باسيم",
    },
  },
  {
    title: {
      id: "Buka Puasa di Wisma Pahang",
      en: "Iftar Event at Wisma Pahang",
      ar: "مأدبة إفطار في ويسما باهانج",
    },
    detail: {
      id: "200 porsi Ayam Bakar 1/4",
      en: "200 portions of 1/4 Grilled Chicken",
      ar: "200 وجبة ربع دجاج مشوي",
    },
  },
  {
    title: {
      id: "Pesanan Ibu-ibu DWP KBRI Cairo",
      en: "DWP Indonesian Embassy Cairo",
      ar: "سيدات السفارة الإندونيسية بالقاهرة (DWP)",
    },
    detail: {
      id: "8–10 ekor Bebek Ungkep, 4 ekor Bebek Goreng, 2 ekor Bebek Bakar, 4 ekor Ayam Bakar, 10 ekor Lele Goreng",
      en: "8–10 Seasoned Ducks, 4 Fried Ducks, 2 Grilled Ducks, 4 Grilled Chickens, 10 Fried Catfish",
      ar: "8–10 بط متبل، 4 بط مقلي، 2 بط مشوي، 4 دجاج مشوي، 10 سمك قرموط مقلي",
    },
  },
  {
    title: {
      id: "Acara di Aula KMNTB",
      en: "Event at KMNTB Hall",
      ar: "فعالية في قاعة KMNTB",
    },
    detail: {
      id: "80 porsi Nasi Ayam Bakar 1/8 & 65 porsi Nasi Ayam Balado 1/8",
      en: "80 portions of 1/8 Grilled Chicken Rice & 65 portions of 1/8 Balado Chicken Rice",
      ar: "80 وجبة أرز دجاج مشوي 1/8 و 65 وجبة أرز دجاج بالادو 1/8",
    },
  },
  {
    title: {
      id: "Sekolah Indonesia Cairo",
      en: "Indonesian School in Cairo (SIC)",
      ar: "المدرسة الإندونيسية بالقاهرة",
    },
    detail: {
      id: "50 porsi Nasi Ayam Bakar 1/4 serta beberapa porsi Bebek Goreng & Bebek Bakar 1/4",
      en: "50 portions of 1/4 Grilled Chicken Rice & assorted 1/4 Fried and Grilled Duck portions",
      ar: "50 وجبة أرز مع ربع دجاج مشوي ووجبات متنوعة من ربع البط المقلي والمشوي",
    },
  },
  {
    title: {
      id: "Racana Pandega KBRI Cairo",
      en: "Racana Pandega Indonesian Embassy Cairo",
      ar: "كشافة راكانا بانديجا - السفارة الإندونيسية بالقاهرة",
    },
    detail: {
      id: "75 porsi Nasi Ayam Bakar 1/8",
      en: "75 portions of 1/8 Grilled Chicken with Rice",
      ar: "75 وجبة أرز مع دجاج مشوي 1/8",
    },
  },
];

const TRANSLATIONS = {
  id: {
    trustedSince: "Dipercaya Sejak Tahun 2017",
    welcomeSub: "Cita rasa masakan Nusantara autentik di Hay Sabi, Kairo.",
    enterMenuBtn: "Lihat Menu & Pesan Sekarang",
    cateringTitle: "Riwayat Katering Kami",
    andManyMore: "Dan masih banyak lagi pesanan katering & acara lainnya...",
    staffTitle: "Tim Bertugas Hari Ini",
    profileBtn: "Profil & Katering",
    open: "● BUKA",
    closed: "● TUTUP",
    soldOut: "HABIS / KOSONG",
    searchPlaceholder: "Cari ayam geprek, nasi goreng, mie, es teh...",
    closedTitle: "Surabaya Resto sedang TUTUP sementara.",
    openHours: "Jam operasional harian:",
    bestSeller: "Menu Terlaris",
    swipe: "Geser →",
    notFound: "Menu tidak ditemukan.",
    choose: "Pilih",
    add: "Tambah",
    totalOrder: "Total Pesanan",
    checkout: "Checkout →",
    itemNoteLabel: "Catatan untuk Menu Ini (Opsional)",
    itemNotePlaceholder:
      "Contoh: Bagian paha, sambal dipisah, tidak pakai kecap...",
    addToCartBtn: "+ Masukkan ke Keranjang",
    selectVariantAlert: "Silakan pilih salah satu varian terlebih dahulu.",
    confirmOrder: "Konfirmasi Pesanan",
    notePrefix: "Catatan:",
    customerNameLabel: "Nama Pemesan *",
    customerNamePlaceholder: "Masukkan nama Anda",
    serviceTypeLabel: "Jenis Layanan *",
    delivery: "Delivery",
    takeAway: "Take Away",
    dineIn: "Dine In",
    deliveryAreaLabel: "Area Pengantaran *",
    haySabi: "Hay Sabi",
    outsideHaySabi: "Luar Hay Sabi",
    freeDeliveryMsg: (min: number) =>
      `🎉 Selamat! Pesanan Anda ≥ ${min} LE — GRATIS Tausil area Hay Sabi.`,
    paidDeliveryMsg: (fee: number, min: number) =>
      `ℹ️ Ongkir Tausil Hay Sabi: ${fee} LE (Gratis jika belanja ≥ ${min} LE).`,
    outsideWarning:
      "⚠️ Surabaya Resto fokus melayani area Hay Sabi. Untuk luar Hay Sabi terdapat minimal order — silakan konfirmasi ke admin via WhatsApp.",
    addressLabel: "Alamat Lengkap Pengiriman *",
    addressPlaceholder: "Contoh: Hay Sabi, Jl. Thoha Dinari No. 10, Lantai 3",
    mapsLabel: "Link Google Maps / Lokasi (Sangat Dianjurkan)",
    mapsPlaceholder: "Tempel link Google Maps di sini...",
    mapsHelper:
      "📍 Sertakan link Google Maps agar pentausil lebih cepat sampai (atau kirim Shareloc langsung saat chat WhatsApp).",
    pickupLocationLabel: "📍 Lokasi Pengambilan:",
    pickupLocationAddress: "Surabaya Resto — Jl. Thoha Dinari No. 26, Hay Sabi",
    pickupTimeLabel: "Jam Pengambilan *",
    seatingAreaLabel: "Pilih Area Tempat Duduk *",
    regularArea: "Luar (Reguler)",
    vipArea: "Ruang VIP",
    vipNotice:
      "⭐ Ketentuan Ruang VIP: Minimal 5 orang untuk dine in di Ruang VIP.",
    guestsLabel: "Jumlah Orang / Jam Kedatangan (Opsional)",
    guestsPlaceholderVip: "Contoh: 6 orang, jam 13.00",
    guestsPlaceholderReg: "Contoh: 2 orang / Meja 04",
    paymentMethodLabel: "Metode Pembayaran *",
    cash: "Cash",
    instapay: "InstaPay",
    qris: "QRIS",
    transferBsi: "Transfer BSI",
    instapayTitle: "Transfer via InstaPay",
    instapayTotalLabel: "Total Transfer (LE):",
    instapayNote: "Kirim bukti transfer InstaPay saat konfirmasi di WhatsApp.",
    bankPrefix: "Bank",
    accountHolderPrefix: "a.n.",
    copied: "Tersalin",
    copy: "Salin",
    totalTransferLabel: "Total Transfer (Rate 2,6):",
    scanQrisTitle: "Scan QRIS Surabaya Resto",
    totalPayRateLabel: "Total Bayar (Rate 2,6):",
    downloadQris: "Unduh Gambar QRIS",
    additionalNotesLabel: "Catatan Tambahan (Opsional)",
    subtotal: "Subtotal",
    deliveryFee: "Tausil",
    askAdmin: "Tanya Admin",
    free: "GRATIS",
    totalPay: "Total Bayar",
    rateNote: (method: string, le: number) => `*Rate ${method}: ${le} LE ÷ 2,6`,
    submitting: "Mencatat Pesanan...",
    sendWa: "Kirim Pesanan ke WhatsApp",
    alertName: "Mohon isi nama pemesan.",
    alertAddress: "Mohon isi alamat pengiriman.",
    alertPickup: "Mohon isi perkiraan jam pengambilan.",
    sharelocReminder: "(Mohon kirim Shareloc di WA)",
    waHeader: "*PESANAN BARU - SURABAYA RESTO*",
    waName: "Nama",
    waService: "Layanan",
    waDetail: "Detail",
    waPayment: "Pembayaran",
    waCurrency: "Mata Uang",
    waDetailsTitle: "Rincian Pesanan",
    waSubtotal: "Subtotal",
    waDeliveryHaySabi: "Tausil (Hay Sabi)",
    waDeliveryOutside: "Tausil (Luar Hay Sabi)",
    waConfirmAdmin: "Konfirmasi Admin",
    waTotal: "TOTAL BAYAR",
    waGeneralNotes: "Catatan Umum",
    waThanks: "Terima kasih! 🙏",
  },
  en: {
    trustedSince: "Trusted Since 2017",
    welcomeSub: "Authentic Indonesian cuisine in Hay Sabi, Cairo.",
    enterMenuBtn: "View Menu & Order Now",
    cateringTitle: "Our Catering History",
    andManyMore: "And many more catering orders & events...",
    staffTitle: "Staff on Duty Today",
    profileBtn: "Profile & Catering",
    open: "● OPEN",
    closed: "● CLOSED",
    soldOut: "SOLD OUT",
    searchPlaceholder: "Search fried chicken, fried rice, noodles, iced tea...",
    closedTitle: "Surabaya Resto is currently CLOSED.",
    openHours: "Daily opening hours:",
    bestSeller: "Best Sellers",
    swipe: "Swipe →",
    notFound: "Menu not found.",
    choose: "Choose",
    add: "Add",
    totalOrder: "Order Total",
    checkout: "Checkout →",
    itemNoteLabel: "Note for This Item (Optional)",
    itemNotePlaceholder:
      "Example: Thigh part, sambal on the side, no sweet soy sauce...",
    addToCartBtn: "+ Add to Cart",
    selectVariantAlert: "Please select a variant first.",
    confirmOrder: "Order Confirmation",
    notePrefix: "Note:",
    customerNameLabel: "Customer Name *",
    customerNamePlaceholder: "Enter your name",
    serviceTypeLabel: "Service Type *",
    delivery: "Delivery",
    takeAway: "Take Away",
    dineIn: "Dine In",
    deliveryAreaLabel: "Delivery Area *",
    haySabi: "Hay Sabi",
    outsideHaySabi: "Outside Hay Sabi",
    freeDeliveryMsg: (min: number) =>
      `🎉 Yay! Orders ≥ ${min} LE get FREE delivery in Hay Sabi.`,
    paidDeliveryMsg: (fee: number, min: number) =>
      `ℹ️ Hay Sabi delivery fee: ${fee} LE (Free for orders ≥ ${min} LE).`,
    outsideWarning:
      "⚠️ Surabaya Resto primarily serves Hay Sabi. Orders outside Hay Sabi have a minimum order — please confirm with admin via WhatsApp.",
    addressLabel: "Full Delivery Address *",
    addressPlaceholder: "Example: Hay Sabi, Thoha Dinari St. No. 10, 3rd Floor",
    mapsLabel: "Google Maps Link / Location (Recommended)",
    mapsPlaceholder: "Paste your Google Maps link here...",
    mapsHelper:
      "📍 Include a Google Maps link for faster delivery (or share your live location directly on WhatsApp).",
    pickupLocationLabel: "📍 Pickup Location:",
    pickupLocationAddress: "Surabaya Resto — Thoha Dinari St. No. 26, Hay Sabi",
    pickupTimeLabel: "Pickup Time *",
    seatingAreaLabel: "Select Seating Area *",
    regularArea: "Regular Area",
    vipArea: "VIP Room",
    vipNotice: "⭐ VIP Room policy: Minimum 5 guests for VIP Room dine-in.",
    guestsLabel: "Number of Guests / Arrival Time (Optional)",
    guestsPlaceholderVip: "Example: 6 guests, 1:00 PM",
    guestsPlaceholderReg: "Example: 2 guests / Table 04",
    paymentMethodLabel: "Payment Method *",
    cash: "Cash",
    instapay: "InstaPay",
    qris: "QRIS",
    transferBsi: "BSI Transfer",
    instapayTitle: "Transfer via InstaPay",
    instapayTotalLabel: "Total Transfer (LE):",
    instapayNote: "Please send your InstaPay transfer receipt via WhatsApp.",
    bankPrefix: "Bank",
    accountHolderPrefix: "Account Name:",
    copied: "Copied",
    copy: "Copy",
    totalTransferLabel: "Transfer Total (Rate 2.6):",
    scanQrisTitle: "Scan Surabaya Resto QRIS",
    totalPayRateLabel: "Total to Pay (Rate 2.6):",
    downloadQris: "Download QRIS Image",
    additionalNotesLabel: "Additional Notes (Optional)",
    subtotal: "Subtotal",
    deliveryFee: "Delivery",
    askAdmin: "Ask Admin",
    free: "FREE",
    totalPay: "Total Payment",
    rateNote: (method: string, le: number) => `*${method} Rate: ${le} LE ÷ 2.6`,
    submitting: "Saving Order...",
    sendWa: "Send Order to WhatsApp",
    alertName: "Please enter your name.",
    alertAddress: "Please enter your delivery address.",
    alertPickup: "Please enter your estimated pickup time.",
    sharelocReminder: "(Please share location on WA)",
    waHeader: "*NEW ORDER - SURABAYA RESTO*",
    waName: "Name",
    waService: "Service",
    waDetail: "Details",
    waPayment: "Payment",
    waCurrency: "Currency",
    waDetailsTitle: "Order Details",
    waSubtotal: "Subtotal",
    waDeliveryHaySabi: "Delivery (Hay Sabi)",
    waDeliveryOutside: "Delivery (Outside Hay Sabi)",
    waConfirmAdmin: "Confirm with Admin",
    waTotal: "TOTAL PAYMENT",
    waGeneralNotes: "Additional Notes",
    waThanks: "Thank you! 🙏",
  },
  ar: {
    trustedSince: "موثوق به منذ عام 2017",
    welcomeSub: "مذاق المطبخ الإندونيسي الأصيل في الحي السابع، القاهرة.",
    enterMenuBtn: "تصفح القائمة واطلب الآن",
    cateringTitle: "سجل خدمات الكاترينج والولائم",
    andManyMore: "وغيرها الكثير من الطلبات والمناسبات...",
    staffTitle: "فريق العمل اليوم",
    profileBtn: "نبذة عنا",
    open: "● مفتوح",
    closed: "● مغلق",
    soldOut: "نفذت الكمية",
    searchPlaceholder: "ابحث عن دجاج، أرز مقلي، نودلز، شاي مثلج...",
    closedTitle: "مطعم سورابايا مغلق مؤقتاً الآن.",
    openHours: "ساعات العمل اليومية:",
    bestSeller: "الأكثر مبيعاً",
    swipe: "← اسحب",
    notFound: "لم يتم العثور على الصنف.",
    choose: "اختر",
    add: "إضافة",
    totalOrder: "إجمالي الطلب",
    checkout: "إتمام الطلب ←",
    itemNoteLabel: "ملاحظة لهذا الصنف (اختياري)",
    itemNotePlaceholder: "مثال: بدون شطة، الصوص جانبي، بدون صويا حلوة...",
    addToCartBtn: "+ أضف إلى السلة",
    selectVariantAlert: "يرجى اختيار أحد الخيارات أولاً.",
    confirmOrder: "تأكيد الطلب",
    notePrefix: "ملاحظة:",
    customerNameLabel: "اسم العميل *",
    customerNamePlaceholder: "أدخل اسمك",
    serviceTypeLabel: "نوع الخدمة *",
    delivery: "توصيل",
    takeAway: "استلام",
    dineIn: "صالة المطعم",
    deliveryAreaLabel: "منطقة التوصيل *",
    haySabi: "الحي السابع",
    outsideHaySabi: "خارج الحي السابع",
    freeDeliveryMsg: (min: number) =>
      `🎉 رائع! طلبك ≥ ${min} جنيه — التوصيل مجاني داخل الحي السابع.`,
    paidDeliveryMsg: (fee: number, min: number) =>
      `ℹ️ رسوم التوصيل للحي السابع: ${fee} جنيه (مجاني للطلبات ≥ ${min} جنيه).`,
    outsideWarning:
      "⚠️ مطعم سورابايا يخدم الحي السابع بشكل أساسي. للطلبات خارج الحي السابع يوجد حد أدنى — يرجى التأكيد مع الإدارة عبر واتساب.",
    addressLabel: "عنوان التوصيل بالتفصيل *",
    addressPlaceholder: "مثال: الحي السابع، شارع طه الديناري رقم 10، الدور 3",
    mapsLabel: "رابط خرائط جوجل / الموقع (يُفضل إضافته)",
    mapsPlaceholder: "الصق رابط خرائط جوجل هنا...",
    mapsHelper:
      "📍 أرفق رابط خرائط جوجل لوصول أسرع (أو أرسل موقعك مباشرة عبر واتساب).",
    pickupLocationLabel: "📍 موقع الاستلام:",
    pickupLocationAddress: "مطعم سورابايا — شارع طه الديناري رقم 26، الحي السابع",
    pickupTimeLabel: "وقت الاستلام *",
    seatingAreaLabel: "اختر منطقة الجلوس *",
    regularArea: "الصالة العادية",
    vipArea: "غرفة VIP",
    vipNotice: "⭐ شروط غرفة VIP: الحد الأدنى 5 أشخاص للجلوس في غرفة VIP.",
    guestsLabel: "عدد الأشخاص / وقت الوصول (اختياري)",
    guestsPlaceholderVip: "مثال: 6 أشخاص، الساعة 1:00 ظهراً",
    guestsPlaceholderReg: "مثال: شخصان / طاولة 04",
    paymentMethodLabel: "طريقة الدفع *",
    cash: "كاش",
    instapay: "إنستا باي",
    qris: "QRIS",
    transferBsi: "تحويل BSI",
    instapayTitle: "التحويل عبر إنستا باي (InstaPay)",
    instapayTotalLabel: "المبلغ المطلوب (جنيه):",
    instapayNote: "يرجى إرسال صورة إيصال التحويل عبر واتساب.",
    bankPrefix: "بنك",
    accountHolderPrefix: "باسم:",
    copied: "تم النسخ",
    copy: "نسخ",
    totalTransferLabel: "إجمالي التحويل (سعر الصرف 2.6):",
    scanQrisTitle: "امسح رمز QRIS لمطعم سورابايا",
    totalPayRateLabel: "المبلغ المطلوب (سعر الصرف 2.6):",
    downloadQris: "تحميل صورة QRIS",
    additionalNotesLabel: "ملاحظات إضافية (اختياري)",
    subtotal: "المجموع الفرعي",
    deliveryFee: "التوصيل",
    askAdmin: "حسب الاتفاق",
    free: "مجاني",
    totalPay: "الإجمالي النهائي",
    rateNote: (method: string, le: number) =>
      `*سعر صرف ${method}: ${le} جنيه ÷ 2.6`,
    submitting: "جاري تسجيل الطلب...",
    sendWa: "إرسال الطلب عبر واتساب",
    alertName: "يرجى إدخال اسم العميل.",
    alertAddress: "يرجى إدخال عنوان التوصيل.",
    alertPickup: "يرجى تحديد وقت الاستلام.",
    sharelocReminder: "(يرجى إرسال الموقع عبر واتساب)",
    waHeader: "*طلب جديد - مطعم سورابايا*",
    waName: "الاسم",
    waService: "الخدمة",
    waDetail: "التفاصيل",
    waPayment: "الدفع",
    waCurrency: "العملة",
    waDetailsTitle: "تفاصيل الطلب",
    waSubtotal: "المجموع الفرعي",
    waDeliveryHaySabi: "التوصيل (الحي السابع)",
    waDeliveryOutside: "التوصيل (خارج الحي السابع)",
    waConfirmAdmin: "تأكيد مع الإدارة",
    waTotal: "الإجمالي النهائي",
    waGeneralNotes: "ملاحظات عامة",
    waThanks: "شكراً لطلبكم! 🙏",
  },
};

const VARIANT_OPTIONS: Record<
  string,
  {
    title: Record<Lang, string>;
    options: {
      value: string;
      label: Record<Lang, string>;
      desc: Record<Lang, string>;
    }[];
  }
> = {
  nasgor: {
    title: {
      id: "Pilih Rasa Nasi Goreng *",
      en: "Choose Fried Rice Flavor *",
      ar: "اختر نكهة الأرز المقلي *",
    },
    options: [
      {
        value: "China",
        label: { id: "China", en: "Chinese Style", ar: "أرز مقلي صيني" },
        desc: {
          id: "Nasi goreng tanpa saos dan kecap, rasanya gurih dan tidak pedas",
          en: "Savory, non-spicy fried rice cooked without sweet soy or chili sauce",
          ar: "أرز مقلي بدون صلصة أو صويا، طعم لذيذ وغير حار",
        },
      },
      {
        value: "Kampung",
        label: { id: "Kampung", en: "Kampung (Original)", ar: "أرز مقلي تقليدي" },
        desc: {
          id: "Nasi goreng original dengan racikan khas Surabaya Resto",
          en: "Original traditional fried rice with Surabaya Resto signature spices",
          ar: "أرز مقلي أصلي بتتبيلة مطعم سورابايا الخاصة",
        },
      },
      {
        value: "Pedas",
        label: { id: "Pedas", en: "Spicy", ar: "حار" },
        desc: {
          id: "Nasi goreng original dengan tambahan rasa pedas yang menggugah selera dan bikin nagih",
          en: "Signature fried rice with an extra spicy kick",
          ar: "أرز مقلي أصلي مع إضافة نكهة حارة شهية",
        },
      },
    ],
  },
  mie: {
    title: {
      id: "Pilih Jenis Mie *",
      en: "Choose Noodle Type *",
      ar: "اختر نوع النودلز *",
    },
    options: [
      {
        value: "Mie Mamak",
        label: { id: "Mie Mamak", en: "Mie Mamak", ar: "مي ماماك" },
        desc: {
          id: "Mie kwetiau dengan rasa gurih yang menggugah selera",
          en: "Flat rice noodles cooked in rich savory seasoning",
          ar: "نودلز عريضة بمذاق غني ولذيذ",
        },
      },
      {
        value: "Mie Bonek",
        label: { id: "Mie Bonek (Spicy)", en: "Mie Bonek (Spicy)", ar: "مي بونيك (حار)" },
        desc: {
          id: "Mie kwetiau dengan rasa pedas yang khas dan tetap gurih",
          en: "Spicy and savory flat rice noodles with a bold kick",
          ar: "نودلز عريضة بمذاق حار ومميز",
        },
      },
      {
        value: "Indomie",
        label: { id: "Indomie", en: "Indomie", ar: "إندومي" },
        desc: {
          id: "Indomie dengan bumbu racikan khas Surabaya Resto",
          en: "Indomie prepared with Surabaya Resto special spices",
          ar: "إندومي بتتبيلة مطعم سورابايا الخاصة",
        },
      },
    ],
  },
  ikan: {
    title: {
      id: "Pilih Olahan Ikan *",
      en: "Choose Fish Style *",
      ar: "اختر طريقة طهي السمك *",
    },
    options: [
      {
        value: "Goreng",
        label: { id: "Goreng", en: "Fried", ar: "مقلي" },
        desc: {
          id: "Ikan digoreng renyah dengan bumbu kuning khas Nusantara",
          en: "Crispy fried fish marinated in traditional Indonesian yellow spices",
          ar: "سمك مقلي مقرمش بتتبيلة البهارات الإندونيسية الصفراء",
        },
      },
      {
        value: "Bakar",
        label: { id: "Bakar", en: "Grilled", ar: "مشوي" },
        desc: {
          id: "Ikan dibakar dengan olesan bumbu kecap rempah meresap",
          en: "Grilled fish glazed with rich spiced sweet soy sauce",
          ar: "سمك مشوي بصلصة الصويا الحلوة والبهارات العطرية",
        },
      },
    ],
  },
};

function getDirectImageUrl(url?: string): string {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed || trimmed === "-") return "";
  const match =
    trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `https://lh3.googleusercontent.com/d/${match[1]}=w500`;
  }
  return trimmed;
}

function getItemStatus(item: MenuItem): "tersedia" | "kosong" | "habis" {
  const val = item.tersedia;
  if (typeof val === "boolean") return val ? "tersedia" : "kosong";
  if (val === undefined || val === null) return "tersedia";

  const normalized = String(val).trim().toLowerCase();
  if (["habis", "sold out", "soldout", "out of stock"].includes(normalized)) {
    return "habis";
  }
  if (["kosong", "false", "0", "no", "tidak", "unavailable", "out"].includes(normalized)) {
    return "kosong";
  }
  return "tersedia";
}

function isItemAvailable(item: MenuItem): boolean {
  return getItemStatus(item) === "tersedia";
}

function getAvailabilityLabel(item: MenuItem, lang: Lang): string {
  const status = getItemStatus(item);
  if (lang === "en") {
    return status === "tersedia" ? "AVAILABLE" : status === "kosong" ? "EMPTY" : "SOLD OUT";
  }
  if (lang === "ar") {
    return status === "tersedia" ? "متوفر" : status === "kosong" ? "فارغ" : "نفذت الكمية";
  }
  return status.toUpperCase();
}

function StaffAvatar({
  src,
  name,
  size = "md",
  onClick,
}: {
  src?: string;
  name: string;
  size?: "sm" | "md";
  onClick?: () => void;
}) {
  const [imgError, setImgError] = useState(false);
  const initial = (name || "?").trim().charAt(0).toUpperCase();
  const dimClass = size === "sm" ? "w-5 h-5 text-[10px]" : "w-10 h-10 text-sm";

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setImgError(true)}
        onClick={onClick}
        className={`${dimClass} rounded-full object-cover border border-[#0F7A3A]/30 shrink-0 bg-white ${
          onClick ? "cursor-pointer hover:opacity-90 transition" : ""
        }`}
      />
    );
  }

  return (
    <div
      className={`${dimClass} rounded-full bg-[#0F7A3A] text-[#E8FFD7] font-extrabold flex items-center justify-center shrink-0`}
    >
      {initial}
    </div>
  );
}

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
  nama_en?: string;
  nama_ar?: string;
  varian: string;
  varian_en?: string;
  varian_ar?: string;
  harga_le: number;
  harga_idr: number;
  deskripsi?: string;
  deskripsi_en?: string;
  deskripsi_ar?: string;
  gambar?: string;
  tersedia?: boolean | string;
  opsi_varian?: string;
  rekomendasi?: boolean | string;
}

interface ConfigData {
  status_toko?: string;
  jam_buka?: string;
  info_promo?: string;
  info_promo_en?: string;
  info_promo_ar?: string;
  bank_nama?: string;
  bank_norek?: string;
  bank_an?: string;
  min_free_ongkir?: number | string;
  ongkir_sabi?: number | string;
  instapay_nomor?: string | number;
  koki_pagi?: string;
  koki_siang?: string;
  admin?: string;
  tausil?: string;
  askok?: string;
  pramusaji?: string;
  koki_pagi_foto?: string;
  koki_siang_foto?: string;
  admin_foto?: string;
  tausil_foto?: string;
  askok_foto?: string;
  pramusaji_foto?: string;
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
    info_promo_en: "Free Delivery in Hay Sabi min. 150 LE! (< 150 LE fee 5 LE)",
    info_promo_ar:
      "توصيل مجاني داخل الحي السابع لطلبات 150 جنيه فأكثر! (أقل من 150 جنيه رسوم 5 جنيه)",
    bank_nama: "BSI",
    bank_norek: "7200147458",
    bank_an: "Fatkhur Rohman",
    min_free_ongkir: 150,
    ongkir_sabi: 5,
    instapay_nomor: "01550574048",
    koki_pagi: "",
    koki_siang: "",
    admin: "",
    tausil: "",
    askok: "",
    pramusaji: "",
    koki_pagi_foto: "",
    koki_siang_foto: "",
    admin_foto: "",
    tausil_foto: "",
    askok_foto: "",
    pramusaji_foto: "",
  });

  const [showSplash, setShowSplash] = useState(true);
  const [splashFading, setSplashFading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [lang, setLang] = useState<Lang>("id");
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [currency, setCurrency] = useState<"LE" | "IDR">("LE");
  const [cart, setCart] = useState<Record<string, CartItem>>({});

  // Modal States
  const [activeVariantItem, setActiveVariantItem] = useState<MenuItem | null>(
    null
  );
  const [selectedVariantOpt, setSelectedVariantOpt] = useState("");
  const [itemNoteInput, setItemNoteInput] = useState("");
  const [lightboxImg, setLightboxImg] = useState<{
    src: string;
    title: string;
  } | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [copiedRek, setCopiedRek] = useState(false);
  const [copiedInstaPay, setCopiedInstaPay] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Data Pemesan
  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState<
    "Delivery" | "Take away" | "Dine in"
  >("Delivery");
  const [deliveryArea, setDeliveryArea] = useState<
    "Hay Sabi" | "Luar Hay Sabi"
  >("Hay Sabi");
  const [addressInput, setAddressInput] = useState("");
  const [mapsLink, setMapsLink] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [dineInArea, setDineInArea] = useState<"Luar (Reguler)" | "Ruang VIP">(
    "Luar (Reguler)"
  );
  const [dineInGuests, setDineInGuests] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "Cash" | "InstaPay" | "QRIS" | "Transfer BSI"
  >("Cash");
  const [orderNotes, setOrderNotes] = useState("");

  const t = TRANSLATIONS[lang];

  const isStoreOpen =
    String(config.status_toko || "BUKA").toUpperCase() === "BUKA";
  const minFreeOngkir = Number(config.min_free_ongkir) || 150;
  const ongkirSabiLE = Number(config.ongkir_sabi) || 5;

  // Timer Animasi Intro (Splash Screen) - hanya sekali per sesi
  useEffect(() => {
    try {
      if (sessionStorage.getItem("sr_intro_seen") === "1") {
        setShowSplash(false);
        return;
      }
      sessionStorage.setItem("sr_intro_seen", "1");
    } catch {
      // Abaikan jika browser membatasi sessionStorage
    }

    const fadeTimer = setTimeout(() => setSplashFading(true), 2500);
    const hideTimer = setTimeout(() => setShowSplash(false), 3000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const skipSplash = () => {
    setSplashFading(true);
    setTimeout(() => setShowSplash(false), 300);
  };

  // Format nomor InstaPay agar angka 0 di depan selalu terjaga
  const instapayNumber = useMemo(() => {
    const raw = String(config.instapay_nomor || "01550574048").trim();
    if (/^1\d{9}$/.test(raw)) return `0${raw}`;
    return raw;
  }, [config.instapay_nomor]);

  // Daftar 6 pembagian peran pekerja beserta foto profil dari tab Config
  const staffRoles = useMemo(() => {
    const roles: {
      key: keyof ConfigData;
      photoKey: keyof ConfigData;
      label: Record<Lang, string>;
    }[] = [
      {
        key: "koki_pagi",
        photoKey: "koki_pagi_foto",
        label: { id: "Koki Pagi", en: "Morning Chef", ar: "طباخ الصباح" },
      },
      {
        key: "koki_siang",
        photoKey: "koki_siang_foto",
        label: { id: "Koki Siang", en: "Afternoon Chef", ar: "طباخ الظهر" },
      },
      {
        key: "admin",
        photoKey: "admin_foto",
        label: { id: "Admin", en: "Admin", ar: "الإدارة" },
      },
      {
        key: "tausil",
        photoKey: "tausil_foto",
        label: { id: "Tausil", en: "Delivery", ar: "التوصيل" },
      },
      {
        key: "askok",
        photoKey: "askok_foto",
        label: { id: "Askok", en: "Kitchen Asst.", ar: "مساعد طباخ" },
      },
      {
        key: "pramusaji",
        photoKey: "pramusaji_foto",
        label: { id: "Pramusaji", en: "Server", ar: "نادل" },
      },
    ];
    return roles
      .map((r) => ({
        role: r.label[lang],
        name: String(config[r.key] || "").trim(),
        photo: getDirectImageUrl(String(config[r.photoKey] || "")),
      }))
      .filter((r) => r.name && r.name !== "-");
  }, [config, lang]);

  const getMenuName = (item: MenuItem) => {
    if (lang === "en" && item.nama_en?.trim()) return item.nama_en.trim();
    if (lang === "ar" && item.nama_ar?.trim()) return item.nama_ar.trim();
    return item.nama;
  };

  const getMenuDesc = (item: MenuItem) => {
    if (lang === "en" && item.deskripsi_en?.trim())
      return item.deskripsi_en.trim();
    if (lang === "ar" && item.deskripsi_ar?.trim())
      return item.deskripsi_ar.trim();
    return item.deskripsi || "";
  };

  const getMenuVariant = (item: MenuItem) => {
    if (lang === "en" && item.varian_en?.trim()) return item.varian_en.trim();
    if (lang === "ar" && item.varian_ar?.trim()) return item.varian_ar.trim();
    return item.varian || "";
  };

  const getPromoText = () => {
    if (lang === "en" && config.info_promo_en?.trim())
      return config.info_promo_en;
    if (lang === "ar" && config.info_promo_ar?.trim())
      return config.info_promo_ar;
    return config.info_promo || "";
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`${API_URL}?_=${Date.now()}`, { cache: "no-store" });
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

  useEffect(() => {
    try {
      if (sessionStorage.getItem("sr_visit_logged") === "1") return;
      sessionStorage.setItem("sr_visit_logged", "1");

      fetch(API_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          action: "log_visit",
          page: showWelcome ? "welcome" : "menu",
          lang,
          currency,
          storeOpen: isStoreOpen,
          userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
        }),
      }).catch(() => {});
    } catch {
      // Abaikan jika sessionStorage diblokir
    }
  }, [showWelcome, lang, currency, isStoreOpen]);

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
    const q = searchQuery.toLowerCase();
    return menuItems.filter((item) => {
      const matchCat =
        selectedCategory === "Semua" ||
        item.kategori?.toLowerCase() === selectedCategory.toLowerCase();
      const matchSearch =
        item.nama?.toLowerCase().includes(q) ||
        item.nama_en?.toLowerCase().includes(q) ||
        item.nama_ar?.toLowerCase().includes(q) ||
        item.varian?.toLowerCase().includes(q) ||
        item.deskripsi?.toLowerCase().includes(q) ||
        item.deskripsi_en?.toLowerCase().includes(q) ||
        item.deskripsi_ar?.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const openItemModal = (item: MenuItem) => {
    if (!isStoreOpen || !isItemAvailable(item)) return;
    setActiveVariantItem(item);
    setSelectedVariantOpt("");
    setItemNoteInput("");
  };

  const confirmAddToCart = () => {
    if (!isStoreOpen || !activeVariantItem || !isItemAvailable(activeVariantItem)) return;
    const optKey = (activeVariantItem.opsi_varian || "").toLowerCase().trim();
    const hasOptions = Boolean(VARIANT_OPTIONS[optKey]);

    if (hasOptions && !selectedVariantOpt) {
      alert(t.selectVariantAlert);
      return;
    }

    const baseVariant = getMenuVariant(activeVariantItem);
    const finalVariant = hasOptions
      ? `${
          baseVariant &&
          activeVariantItem.varian !== "Pilih Rasa" &&
          activeVariantItem.varian !== "Pilih Jenis Mie"
            ? baseVariant + " - "
            : ""
        }${selectedVariantOpt}`
      : baseVariant || "Reguler";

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

  const ongkirLE =
    orderType === "Delivery" && deliveryArea === "Hay Sabi"
      ? subtotalLE >= minFreeOngkir
        ? 0
        : ongkirSabiLE
      : 0;
  const ongkirIDR = ongkirLE > 0 ? 2 : 0;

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

  const handleCopyInstaPay = () => {
    navigator.clipboard.writeText(instapayNumber);
    setCopiedInstaPay(true);
    setTimeout(() => setCopiedInstaPay(false), 2000);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStoreOpen) return;
    if (!customerName.trim()) return alert(t.alertName);
    if (orderType === "Delivery" && !addressInput.trim())
      return alert(t.alertAddress);
    if (orderType === "Take away" && !pickupTime.trim())
      return alert(t.alertPickup);

    setIsSubmitting(true);

    let detailLokasi = "";
    if (orderType === "Delivery") {
      detailLokasi = `${deliveryArea} - ${addressInput}${
        mapsLink.trim()
          ? ` | Maps: ${mapsLink.trim()}`
          : ` ${t.sharelocReminder}`
      }`;
    } else if (orderType === "Take away") {
      detailLokasi = `Jl. Thoha Dinari No. 26 (${pickupTime})`;
    } else {
      detailLokasi = `Dine In ${dineInArea}${
        dineInGuests ? ` (${dineInGuests})` : ""
      }`;
    }

    const rincianLines = cartList.map((c, idx) => {
      const unitPrice =
        currency === "LE" ? Number(c.item.harga_le) : Number(c.item.harga_idr);
      const sub = unitPrice * c.qty;
      const priceLabel = currency === "LE" ? `${sub} LE` : `${sub}K`;
      const noteText = c.catatanItem
        ? `\n   _${t.notePrefix} ${c.catatanItem}_`
        : "";
      return `${idx + 1}. *${getMenuName(c.item)}* (${c.varianDipilih}) x${
        c.qty
      } = ${priceLabel}${noteText}`;
    });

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
                `${c.item.nama} (${c.varianDipilih}) x${c.qty}${
                  c.catatanItem ? ` [${c.catatanItem}]` : ""
                }`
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

    let msg = `${t.waHeader}\n`;
    msg += `----------------------------------\n`;
    msg += `*${t.waName}:* ${customerName}\n`;
    msg += `*${t.waService}:* ${orderType}\n`;
    msg += `*${t.waDetail}:* ${detailLokasi}\n`;
    msg += `*${t.waPayment}:* ${paymentMethod}\n`;
    msg += `*${t.waCurrency}:* ${currency === "LE" ? "EGP (LE)" : "IDR"}\n`;
    msg += `----------------------------------\n\n`;
    msg += `*${t.waDetailsTitle}:*\n${rincianLines.join("\n")}\n\n`;
    msg += `----------------------------------\n`;
    msg += `*${t.waSubtotal}:* ${formatPrice(subtotalLE, subtotalIDR)}\n`;

    if (orderType === "Delivery") {
      if (deliveryArea === "Hay Sabi") {
        msg += `*${t.waDeliveryHaySabi}:* ${
          ongkirLE === 0 ? t.free : formatPrice(ongkirLE, ongkirIDR)
        }\n`;
      } else {
        msg += `*${t.waDeliveryOutside}:* ${t.waConfirmAdmin}\n`;
      }
    }

    msg += `*${t.waTotal}: ${formatPrice(finalTotalLE, finalTotalIDR)}*\n`;
    if (paymentMethod === "InstaPay") {
      msg += `*InstaPay:* ${finalTotalLE} LE (ke ${instapayNumber})\n`;
    } else if (paymentMethod === "QRIS" || paymentMethod === "Transfer BSI") {
      msg += `*${paymentMethod} (Rate 2.6):* ${formatRupiah(
        totalTransferIDR
      )} (${finalTotalLE} LE ÷ 2.6)\n`;
    }
    if (orderNotes.trim()) msg += `*${t.waGeneralNotes}:* ${orderNotes}\n`;
    msg += `\n${t.waThanks}`;

    setIsSubmitting(false);
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,
      "_blank"
    );
  };

  // ANIMASI INTRO (SPLASH SCREEN ~2 DETIK)
  if (showSplash) {
    return (
      <div
        className={`fixed inset-0 z-[100] bg-gradient-to-b from-[#0F7A3A] via-[#0b5e2c] to-[#073d1c] flex flex-col items-center justify-center px-6 text-white transition-all duration-500 ${
          splashFading
            ? "opacity-0 scale-105 pointer-events-none"
            : "opacity-100 scale-100"
        }`}
      >
        <style>{`
          @keyframes srLogoIn {
            0% { opacity: 0; transform: scale(0.72); }
            100% { opacity: 1; transform: scale(1); }
          }
          @keyframes srRingPulse {
            0% { opacity: 0.55; transform: scale(0.95); }
            100% { opacity: 0; transform: scale(1.38); }
          }
          @keyframes srTextUp {
            0% { opacity: 0; transform: translateY(14px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          @keyframes srBar {
            0% { width: 0%; }
            100% { width: 100%; }
          }
          .animate-sr-logo {
            animation: srLogoIn 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          .animate-sr-ring {
            animation: srRingPulse 1.5s ease-out infinite;
          }
          .animate-sr-text {
            opacity: 0;
            animation: srTextUp 0.6s ease-out 0.32s forwards;
          }
          .animate-sr-sub {
            opacity: 0;
            animation: srTextUp 0.6s ease-out 0.52s forwards;
          }
          .animate-sr-bar {
            animation: srBar 1.8s ease-in-out forwards;
          }
        `}</style>

        {/* Tombol Lewati di Pojok Kanan Atas */}
        <button
          type="button"
          onClick={skipSplash}
          className="absolute top-5 right-5 text-xs font-bold text-[#E8FFD7]/90 hover:text-white bg-white/10 hover:bg-white/20 px-3.5 py-1.5 rounded-full transition"
        >
          Lewati →
        </button>

        {/* Logo + Pendar Cahaya */}
        <div className="relative flex items-center justify-center">
          <div className="absolute w-32 h-32 rounded-full bg-[#E8FFD7]/25 animate-sr-ring" />
          <div className="animate-sr-logo relative w-28 h-28 rounded-full bg-white p-1.5 shadow-2xl ring-8 ring-[#E8FFD7]/20">
            <img
              src="/logo.png"
              alt="Surabaya Resto"
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>

        {/* Judul & Tagline */}
        <div className="animate-sr-text text-center mt-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Surabaya Resto
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm font-bold text-[#E8FFD7] tracking-wide">
            Dipercaya Sejak Tahun 2017
          </p>
        </div>

        <p className="animate-sr-sub mt-1.5 text-[11px] sm:text-xs text-white/75 tracking-wide">
          Cita Rasa Nusantara • Hay Sabi, Kairo
        </p>

        {/* Garis Progress Halus */}
        <div className="mt-8 w-44 h-1 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-[#E8FFD7] rounded-full animate-sr-bar" />
        </div>
      </div>
    );
  }

  // SLIDE PERTAMA (WELCOME / PROFIL, TIM BERTUGAS & RIWAYAT KATERING)
  if (showWelcome) {
    return (
      <div
        dir={lang === "ar" ? "rtl" : "ltr"}
        className="min-h-screen bg-gradient-to-b from-[#0F7A3A] via-[#0c6630] to-[#E8FFD7] text-slate-900 font-sans pb-12"
      >
        {/* Top Bar Pemilih Bahasa */}
        <div className="max-w-2xl mx-auto px-4 pt-4 flex items-center justify-between">
          <span
            className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full ${
              isStoreOpen
                ? "bg-[#E8FFD7] text-[#0F7A3A]"
                : "bg-red-500 text-white"
            }`}
          >
            {isStoreOpen ? t.open : t.closed} • {config.jam_buka}
          </span>

          <div className="flex items-center bg-[#095427] p-1 rounded-full text-xs font-bold">
            {(["id", "en", "ar"] as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-2.5 py-1 rounded-full transition ${
                  lang === code
                    ? "bg-[#E8FFD7] text-[#0F7A3A]"
                    : "text-white/80 hover:text-white"
                }`}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Logo & Dipercaya Sejak 2017 */}
        <div className="max-w-2xl mx-auto px-4 pt-8 pb-6 text-center text-white">
          <div className="w-28 h-28 mx-auto rounded-full bg-white p-1.5 shadow-xl ring-4 ring-[#E8FFD7]/40">
            <img
              src="/logo.png"
              alt="Surabaya Resto"
              className="w-full h-full rounded-full object-cover"
            />
          </div>

          <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Surabaya Resto
          </h1>

          <div className="mt-2 inline-flex items-center gap-1.5 bg-[#E8FFD7] text-[#0F7A3A] px-4 py-1.5 rounded-full text-xs sm:text-sm font-extrabold shadow-sm">
            <Award className="w-4 h-4 shrink-0" />
            <span>{t.trustedSince}</span>
          </div>

          <p className="mt-2.5 text-xs sm:text-sm text-[#E8FFD7]/95 max-w-md mx-auto">
            {t.welcomeSub}
          </p>

          {/* Tombol Masuk ke Menu Utama */}
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setShowWelcome(false)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#E8FFD7] hover:bg-white text-[#0F7A3A] font-extrabold text-sm sm:text-base px-8 py-3.5 rounded-2xl shadow-lg transition active:scale-95"
            >
              <span>{t.enterMenuBtn}</span>
              <ArrowRight
                className={`w-4 h-4 ${lang === "ar" ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Kartu Konten: Tim Bertugas (6 Peran + Foto Profil) + Riwayat Katering */}
        <div className="max-w-2xl mx-auto px-4 space-y-4">
          {staffRoles.length > 0 && (
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-md border border-[#cbeaa8]">
              <div className="flex items-center gap-2 mb-3">
                <div className="bg-[#E8FFD7] p-2 rounded-xl text-[#0F7A3A]">
                  <Users className="w-4 h-4" />
                </div>
                <h2 className="font-extrabold text-sm sm:text-base text-[#0F7A3A]">
                  {t.staffTitle}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {staffRoles.map((s, idx) => (
                  <div
                    key={idx}
                    className="bg-[#f4ffeb] border border-[#b8e298] rounded-2xl px-3 py-2.5 flex items-center gap-3"
                  >
                    <StaffAvatar
                      key={s.photo || s.name}
                      src={s.photo}
                      name={s.name}
                      size="md"
                      onClick={
                        s.photo
                          ? () =>
                              setLightboxImg({
                                src: s.photo,
                                title: `${s.name} — ${s.role}`,
                              })
                          : undefined
                      }
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F7A3A]">
                        {s.role}
                      </p>
                      <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                        {s.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Riwayat Katering */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-md border border-[#cbeaa8]">
            <div className="flex items-center gap-2 mb-3.5">
              <div className="bg-[#E8FFD7] p-2 rounded-xl text-[#0F7A3A]">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <h2 className="font-extrabold text-sm sm:text-base text-[#0F7A3A]">
                {t.cateringTitle}
              </h2>
            </div>

            <div className="space-y-2.5">
              {CATERING_HISTORY.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[#f4ffeb] border border-[#d8f0c0] rounded-2xl p-3 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#0F7A3A] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-bold text-xs sm:text-sm text-slate-900">
                      {item.title[lang]}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {item.detail[lang]}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-3.5 text-center text-xs font-bold text-[#0F7A3A] italic">
              {t.andManyMore}
            </p>
          </div>

          {/* Tombol Masuk ke Menu (Bawah) */}
          <button
            type="button"
            onClick={() => setShowWelcome(false)}
            className="w-full bg-[#0F7A3A] hover:bg-[#0b5e2c] text-white font-extrabold text-sm sm:text-base py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 transition active:scale-[0.99]"
          >
            <span>{t.enterMenuBtn}</span>
            <ArrowRight
              className={`w-4 h-4 ${lang === "ar" ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        {/* Lightbox Foto Profil di Slide Pembuka */}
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
      </div>
    );
  }

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="min-h-screen bg-[#E8FFD7] text-slate-900 pb-28 font-sans"
    >
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-[#0F7A3A] text-white shadow-md">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div
            onClick={() => setShowWelcome(true)}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer"
            title={t.profileBtn}
          >
            <img
              src="/logo.png"
              alt="Surabaya Resto"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white p-0.5 object-cover shadow-sm shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-sm sm:text-lg leading-tight truncate">
                  Surabaya Resto
                </h1>
                <span
                  className={`text-[9px] sm:text-[10px] font-extrabold px-1.5 sm:px-2 py-0.5 rounded-full shrink-0 ${
                    isStoreOpen
                      ? "bg-[#E8FFD7] text-[#0F7A3A]"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {isStoreOpen ? t.open : t.closed}
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-[#E8FFD7] flex items-center gap-1 truncate mt-0.5">
                <MapPin className="w-3 h-3 shrink-0" /> Jl. Thoha Dinari No. 26 •{" "}
                <Clock className="w-3 h-3 shrink-0" /> {config.jam_buka}
              </p>
            </div>
          </div>

          {/* Kanan Atas: Pemilih 3 Bahasa + Toggle Mata Uang LE / IDR */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsLangMenuOpen((prev) => !prev)}
                className="flex items-center gap-1 bg-[#095427] hover:bg-[#07421e] text-[#E8FFD7] px-2.5 py-1.5 rounded-full text-xs font-bold transition"
                aria-label="Pilih Bahasa"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{lang.toUpperCase()}</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {isLangMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsLangMenuOpen(false)}
                  />
                  <div
                    className={`absolute top-full mt-1.5 z-50 w-36 bg-white text-slate-800 rounded-2xl shadow-xl border border-[#cbeaa8] overflow-hidden py-1 ${
                      lang === "ar" ? "left-0" : "right-0"
                    }`}
                  >
                    {[
                      { code: "id" as Lang, label: "🇮🇩 Indonesia" },
                      { code: "en" as Lang, label: "🇬🇧 English" },
                      { code: "ar" as Lang, label: "🇪🇬 العربية" },
                    ].map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => {
                          setLang(opt.code);
                          setIsLangMenuOpen(false);
                        }}
                        className={`w-full text-start px-3.5 py-2 text-xs font-bold flex items-center justify-between transition ${
                          lang === opt.code
                            ? "bg-[#E8FFD7] text-[#0F7A3A]"
                            : "hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <span>{opt.label}</span>
                        {lang === opt.code && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center bg-[#095427] p-1 rounded-full text-xs font-bold">
              <button
                onClick={() => setCurrency("LE")}
                className={`px-2 py-1 rounded-full transition ${
                  currency === "LE"
                    ? "bg-[#E8FFD7] text-[#0F7A3A]"
                    : "text-white/80"
                }`}
              >
                LE
              </button>
              <button
                onClick={() => setCurrency("IDR")}
                className={`px-2 py-1 rounded-full transition ${
                  currency === "IDR"
                    ? "bg-[#E8FFD7] text-[#0F7A3A]"
                    : "text-white/80"
                }`}
              >
                IDR
              </button>
            </div>
          </div>
        </div>

        {/* SEARCH BAR */}
        <div className="max-w-2xl mx-auto px-4 pb-3">
          <div className="relative">
            <Search
              className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${
                lang === "ar" ? "right-3.5" : "left-3.5"
              }`}
            />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full py-2 rounded-xl bg-white text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#84CC16] ${
                lang === "ar" ? "pr-10 pl-4" : "pl-10 pr-4"
              }`}
            />
          </div>
        </div>

        {/* TAB KATEGORI */}
        <div className="bg-[#f4ffeb] border-b border-[#c5e8ab] overflow-x-auto no-scrollbar">
          <div className="max-w-2xl mx-auto px-4 py-2.5 flex gap-2 whitespace-nowrap">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              const label = CATEGORY_LABELS[cat]?.[lang] || cat;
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
                  {label} ({categoryCounts[cat] || 0})
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-4 space-y-4">
        {/* BANNER INFO & PROMO */}
        {!isStoreOpen ? (
          <div className="bg-red-50 border border-red-200 text-red-800 p-3.5 rounded-2xl flex items-center gap-3 shadow-xs">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <div className="text-xs">
              <p className="font-bold">{t.closedTitle}</p>
              <p>
                {t.openHours} {config.jam_buka}.
              </p>
            </div>
          </div>
        ) : (
          getPromoText() && (
            <div className="bg-white border border-[#b8e298] p-3 rounded-2xl flex items-center gap-3 shadow-xs">
              <div className="bg-[#E8FFD7] p-2 rounded-xl text-[#0F7A3A] shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                {getPromoText()}
              </p>
            </div>
          )
        )}

        {/* INFO TIM BERTUGAS HARI INI (DENGAN AVATAR MINI) & TOMBOL PROFIL */}
        <div className="bg-white border border-[#b8e298] px-3.5 py-2.5 rounded-2xl flex flex-wrap items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#0F7A3A]">
              <Users className="w-3.5 h-3.5" /> {t.staffTitle}:
            </span>
            {staffRoles.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {staffRoles.map((s, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 bg-[#f4ffeb] border border-[#cbeaa8] text-slate-800 text-[11px] ps-1 pe-2.5 py-0.5 rounded-full"
                  >
                    <StaffAvatar
                      key={s.photo || s.name}
                      src={s.photo}
                      name={s.name}
                      size="sm"
                      onClick={
                        s.photo
                          ? () =>
                              setLightboxImg({
                                src: s.photo,
                                title: `${s.name} — ${s.role}`,
                              })
                          : undefined
                      }
                    />
                    <span>
                      <span className="font-semibold text-[#0F7A3A]">
                        {s.role}:
                      </span>{" "}
                      <span className="font-bold">{s.name}</span>
                    </span>
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-[11px] text-slate-500">
                Surabaya Resto Team
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowWelcome(true)}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F7A3A] bg-[#E8FFD7] hover:bg-[#d8f7bf] px-2.5 py-1 rounded-xl shrink-0 transition"
          >
            <Info className="w-3.5 h-3.5" /> {t.profileBtn}
          </button>
        </div>

        {/* MENU TERLARIS / REKOMENDASI */}
        {!loading &&
          selectedCategory === "Semua" &&
          !searchQuery &&
          recommendedItems.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="font-extrabold text-sm text-[#0F7A3A] flex items-center gap-1.5">
                  <Flame className="w-4 h-4 fill-[#0F7A3A]" /> {t.bestSeller}
                </h2>
                <span className="text-[11px] text-slate-500">{t.swipe}</span>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                {recommendedItems.map((item) => {
                  const imgUrl = getDirectImageUrl(item.gambar);
                  const displayName = getMenuName(item);
                  const available = isItemAvailable(item);
                  const canOrder = isStoreOpen && available;
                  const statusLabel = getAvailabilityLabel(item, lang);
                  return (
                    <div
                      key={`rec-${item.id}`}
                      className={`w-44 shrink-0 bg-white rounded-2xl p-2.5 shadow-sm border flex flex-col justify-between gap-2 ${
                        available
                          ? "border-[#cbeaa8]"
                          : "border-red-200 bg-slate-50/90 opacity-75"
                      }`}
                    >
                      <div
                        onClick={() =>
                          available &&
                          imgUrl &&
                          setLightboxImg({ src: imgUrl, title: displayName })
                        }
                        className={`w-full h-28 rounded-xl bg-[#f4ffeb] overflow-hidden flex items-center justify-center relative ${
                          available && imgUrl ? "cursor-pointer" : "cursor-default"
                        }`}
                      >
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={displayName}
                            className={`w-full h-full object-cover ${
                              !available ? "grayscale" : ""
                            }`}
                          />
                        ) : (
                          <CategoryPlaceholder kategori={item.kategori} />
                        )}
                      <span
                        className={`absolute top-1.5 inset-x-1.5 text-[10px] font-extrabold text-center py-0.5 rounded-md shadow-xs ${
                          available
                            ? "bg-green-700/95 text-white"
                            : "bg-red-600/95 text-white"
                        }`}
                      >
                        {statusLabel}
                      </span>
                      </div>
                      <div>
                        <p className="font-bold text-xs text-slate-900 line-clamp-1">
                          {displayName}
                        </p>
                        <p className="text-[10px] text-slate-500 line-clamp-1">
                          {getMenuVariant(item)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-1 gap-1">
                        <span className="font-extrabold text-xs text-[#0F7A3A]">
                          {formatPrice(item.harga_le, item.harga_idr)}
                        </span>
                        {canOrder ? (
                          <button
                            type="button"
                            onClick={() => openItemModal(item)}
                            className="bg-[#0F7A3A] text-white p-1.5 rounded-lg hover:bg-[#0b5e2c]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            aria-disabled="true"
                            className={`text-[10px] font-extrabold px-2 py-1 rounded-lg cursor-not-allowed select-none ${
                              available
                                ? "bg-slate-100 text-slate-600"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {isStoreOpen ? statusLabel : t.closed}
                          </button>
                        )}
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
              <p className="text-slate-600 font-medium text-sm">{t.notFound}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredMenu.map((item) => {
                const imgUrl = getDirectImageUrl(item.gambar);
                const totalQty = getItemTotalQty(item.id);
                const displayName = getMenuName(item);
                const displayDesc = getMenuDesc(item);
                const displayVariant =
                  getMenuVariant(item) ||
                  CATEGORY_LABELS[item.kategori]?.[lang] ||
                  item.kategori;
                const hasVariantModal = Boolean(
                  VARIANT_OPTIONS[(item.opsi_varian || "").toLowerCase().trim()]
                );
                const available = isItemAvailable(item);
                const canOrder = isStoreOpen && available;
                const statusLabel = getAvailabilityLabel(item, lang);

                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl p-3 shadow-sm border flex gap-3 items-stretch ${
                      available
                        ? "bg-white border-[#cbeaa8]"
                        : "bg-slate-50/95 border-red-200 opacity-75"
                    }`}
                  >
                    <div
                      onClick={() =>
                        available &&
                        imgUrl &&
                        setLightboxImg({ src: imgUrl, title: displayName })
                      }
                      className={`w-24 h-24 rounded-xl bg-[#f4ffeb] border border-[#e0f5ce] shrink-0 overflow-hidden flex items-center justify-center relative ${
                        available && imgUrl ? "cursor-pointer group" : "cursor-default"
                      }`}
                    >
                      {imgUrl ? (
                        <>
                          <img
                            src={imgUrl}
                            alt={displayName}
                            className={`w-full h-full object-cover ${
                              !available ? "grayscale" : ""
                            }`}
                          />
                          {available && (
                            <div className="absolute bottom-1 right-1 bg-black/50 text-white p-1 rounded-md opacity-80">
                              <ZoomIn className="w-3 h-3" />
                            </div>
                          )}
                        </>
                      ) : (
                        <CategoryPlaceholder kategori={item.kategori} />
                      )}
                      {!available && (
                        <span className="absolute inset-x-1 bottom-1 bg-red-600 text-white text-[9px] font-extrabold text-center py-0.5 rounded-md shadow-xs">
                          {statusLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap mb-1">
                          <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#E8FFD7] text-[#0F7A3A]">
                            {displayVariant}
                          </span>
                          <span
                            className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                              available
                                ? "bg-green-100 text-green-700 border-green-200"
                                : "bg-red-100 text-red-700 border-red-200"
                            }`}
                          >
                            {statusLabel}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900 text-sm leading-snug">
                          {displayName}
                        </h3>
                        {displayDesc && (
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                            {displayDesc}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2 mt-1 gap-1">
                        <div>
                          <span className="font-extrabold text-[#0F7A3A] text-sm">
                            {formatPrice(item.harga_le, item.harga_idr)}
                          </span>
                          <span className="text-[10px] text-slate-400 mx-1">
                            (
                            {currency === "LE"
                              ? `${item.harga_idr}K`
                              : `${item.harga_le} LE`}
                            )
                          </span>
                        </div>

                        {canOrder ? (
                          <button
                            type="button"
                            onClick={() => openItemModal(item)}
                            className="flex items-center gap-1 bg-[#0F7A3A] hover:bg-[#0b5e2c] text-white text-xs font-bold px-3 py-1.5 rounded-xl transition active:scale-95 relative"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            {hasVariantModal ? t.choose : t.add}
                            {totalQty > 0 && (
                              <span className="mx-1 bg-[#E8FFD7] text-[#0F7A3A] text-[10px] font-extrabold px-1.5 rounded-full">
                                {totalQty}
                              </span>
                            )}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            aria-disabled="true"
                            className={`border text-[11px] font-extrabold px-2.5 py-1.5 rounded-xl cursor-not-allowed select-none ${
                              available
                                ? "bg-slate-100 text-slate-600 border-slate-200"
                                : "bg-red-100 text-red-700 border-red-200"
                            }`}
                          >
                            {isStoreOpen ? statusLabel : t.closed}
                          </button>
                        )}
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
              type="button"
              disabled={!isStoreOpen}
              onClick={() => setIsCheckoutOpen(true)}
              className={`w-full bg-[#0F7A3A] hover:bg-[#0b5e2c] disabled:bg-slate-400 disabled:cursor-not-allowed text-white rounded-2xl p-3.5 shadow-xl flex items-center justify-between transition active:scale-[0.99] ${
                !isStoreOpen ? "opacity-75" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-xl relative">
                  <ShoppingBag className="w-5 h-5" />
                  <span className="absolute -top-1.5 -right-1.5 bg-[#E8FFD7] text-[#0F7A3A] text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                </div>
                <div className="text-start">
                  <p className="text-[11px] text-[#E8FFD7]">{t.totalOrder}</p>
                  <p className="font-extrabold text-sm sm:text-base">
                    {formatPrice(subtotalLE, subtotalIDR)}
                  </p>
                </div>
              </div>
              <span className="font-bold text-xs sm:text-sm bg-white text-[#0F7A3A] px-4 py-2 rounded-xl">
                {isStoreOpen ? t.checkout : t.closed}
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

      {/* POP-UP VARIAN INSTAN & CATATAN PER ITEM */}
      {activeVariantItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl max-h-[88vh] overflow-y-auto p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="font-extrabold text-base text-[#0F7A3A]">
                  {getMenuName(activeVariantItem)}
                </h2>
                <p className="text-xs text-slate-500">
                  {getMenuVariant(activeVariantItem)} •{" "}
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

            {VARIANT_OPTIONS[
              (activeVariantItem.opsi_varian || "").toLowerCase().trim()
            ] && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-800">
                  {
                    VARIANT_OPTIONS[
                      (activeVariantItem.opsi_varian || "").toLowerCase().trim()
                    ].title[lang]
                  }
                </p>
                {VARIANT_OPTIONS[
                  (activeVariantItem.opsi_varian || "").toLowerCase().trim()
                ].options.map((opt) => {
                  const selected = selectedVariantOpt === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSelectedVariantOpt(opt.value)}
                      className={`w-full text-start p-3 rounded-2xl border transition ${
                        selected
                          ? "bg-[#E8FFD7] border-[#0F7A3A] ring-1 ring-[#0F7A3A]"
                          : "bg-white border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-900">
                          {opt.label[lang]}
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
                        {opt.desc[lang]}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t.itemNoteLabel}
              </label>
              <input
                type="text"
                placeholder={t.itemNotePlaceholder}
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
              {t.addToCartBtn} (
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
                {t.confirmOrder}
              </h2>
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCheckout} className="space-y-4 mt-4">
              {/* Ringkasan Keranjang */}
              <div className="bg-[#f4ffeb] p-3 rounded-2xl border border-[#cbeaa8] space-y-2.5 max-h-48 overflow-y-auto">
                {cartList.map((c) => (
                  <div
                    key={c.cartKey}
                    className="flex justify-between items-center gap-2 text-xs border-b border-[#d8f0c0] last:border-0 pb-2 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-800 truncate">
                        {getMenuName(c.item)}
                      </p>
                      <p className="text-[11px] text-slate-600">
                        {c.varianDipilih}
                      </p>
                      {c.catatanItem && (
                        <p className="text-[10px] italic text-[#0F7A3A]">
                          {t.notePrefix} {c.catatanItem}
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
                  {t.customerNameLabel}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t.customerNamePlaceholder}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0F7A3A]"
                />
              </div>

              {/* Pilihan Layanan */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {t.serviceTypeLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "Delivery" as const, icon: Bike, label: t.delivery },
                    { id: "Take away" as const, icon: Store, label: t.takeAway },
                    { id: "Dine in" as const, icon: Utensils, label: t.dineIn },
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
                      {t.deliveryAreaLabel}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: "Hay Sabi", label: t.haySabi },
                          { id: "Luar Hay Sabi", label: t.outsideHaySabi },
                        ] as const
                      ).map((area) => (
                        <button
                          key={area.id}
                          type="button"
                          onClick={() => setDeliveryArea(area.id)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                            deliveryArea === area.id
                              ? "bg-[#0F7A3A] border-[#0F7A3A] text-white"
                              : "bg-white border-slate-200 text-slate-600"
                          }`}
                        >
                          {area.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {deliveryArea === "Hay Sabi" ? (
                    <p className="text-[11px] text-[#0F7A3A] font-medium bg-[#E8FFD7] px-3 py-2 rounded-xl">
                      {subtotalLE >= minFreeOngkir
                        ? t.freeDeliveryMsg(minFreeOngkir)
                        : t.paidDeliveryMsg(ongkirSabiLE, minFreeOngkir)}
                    </p>
                  ) : (
                    <p className="text-[11px] text-amber-800 font-medium bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
                      {t.outsideWarning}
                    </p>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.addressLabel}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={t.addressPlaceholder}
                      value={addressInput}
                      onChange={(e) => setAddressInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#0F7A3A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.mapsLabel}
                    </label>
                    <input
                      type="text"
                      placeholder={t.mapsPlaceholder}
                      value={mapsLink}
                      onChange={(e) => setMapsLink(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#0F7A3A]"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      {t.mapsHelper}
                    </p>
                  </div>
                </div>
              )}

              {orderType === "Take away" && (
                <div className="space-y-3 bg-[#f4ffeb] p-3 rounded-2xl border border-[#cbeaa8]">
                  <div className="text-xs text-slate-700">
                    <span className="font-bold text-[#0F7A3A] block">
                      {t.pickupLocationLabel}
                    </span>
                    {t.pickupLocationAddress}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.pickupTimeLabel}
                    </label>
                    <input
                      type="time"
                      required
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#0F7A3A]"
                    />
                  </div>
                </div>
              )}

              {orderType === "Dine in" && (
                <div className="space-y-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t.seatingAreaLabel}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: "Luar (Reguler)", label: t.regularArea },
                          { id: "Ruang VIP", label: t.vipArea },
                        ] as const
                      ).map((spot) => (
                        <button
                          key={spot.id}
                          type="button"
                          onClick={() => setDineInArea(spot.id)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                            dineInArea === spot.id
                              ? "bg-[#0F7A3A] border-[#0F7A3A] text-white"
                              : "bg-white border-slate-200 text-slate-600"
                          }`}
                        >
                          {spot.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {dineInArea === "Ruang VIP" && (
                    <p className="text-[11px] text-amber-800 font-medium bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
                      {t.vipNotice}
                    </p>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.guestsLabel}
                    </label>
                    <input
                      type="text"
                      placeholder={
                        dineInArea === "Ruang VIP"
                          ? t.guestsPlaceholderVip
                          : t.guestsPlaceholderReg
                      }
                      value={dineInGuests}
                      onChange={(e) => setDineInGuests(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#0F7A3A]"
                    />
                  </div>
                </div>
              )}

              {/* Metode Pembayaran (4 Pilihan: Cash, InstaPay, QRIS, Transfer BSI) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {t.paymentMethodLabel}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "Cash", label: t.cash },
                      { id: "InstaPay", label: t.instapay },
                      { id: "QRIS", label: t.qris },
                      { id: "Transfer BSI", label: t.transferBsi },
                    ] as const
                  ).map((method) => (
                    <button
                      type="button"
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-bold transition ${
                        paymentMethod === method.id
                          ? "bg-[#0F7A3A] border-[#0F7A3A] text-white"
                          : "bg-white border-slate-200 text-slate-600"
                      }`}
                    >
                      {method.label}
                    </button>
                  ))}
                </div>

                {/* Info Otomatis InstaPay */}
                {paymentMethod === "InstaPay" && (
                  <div className="mt-2.5 bg-[#f4ffeb] border border-[#b8e298] p-3 rounded-2xl flex items-center justify-between gap-2">
                    <div className="text-xs">
                      <p className="font-bold text-[#0F7A3A]">
                        {t.instapayTitle}
                      </p>
                      <p className="font-extrabold text-base text-slate-900 tracking-wide">
                        {instapayNumber}
                      </p>
                      <p className="text-[11px] font-bold text-[#0F7A3A] mt-1">
                        {t.instapayTotalLabel} {finalTotalLE} LE
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {t.instapayNote}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyInstaPay}
                      className="flex items-center gap-1 bg-white border border-[#0F7A3A] text-[#0F7A3A] text-xs font-bold px-3 py-2 rounded-xl shrink-0"
                    >
                      {copiedInstaPay ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> {t.copied}
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> {t.copy}
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Info Otomatis Transfer BSI */}
                {paymentMethod === "Transfer BSI" && (
                  <div className="mt-2.5 bg-[#f4ffeb] border border-[#b8e298] p-3 rounded-2xl flex items-center justify-between gap-2">
                    <div className="text-xs">
                      <p className="font-bold text-[#0F7A3A]">
                        {t.bankPrefix} {config.bank_nama || "BSI"}
                      </p>
                      <p className="font-extrabold text-base text-slate-900 tracking-wide">
                        {config.bank_norek || "7200147458"}
                      </p>
                      <p className="text-[11px] text-slate-600">
                        {t.accountHolderPrefix}{" "}
                        {config.bank_an || "Fatkhur Rohman"}
                      </p>
                      <p className="text-[11px] font-bold text-[#0F7A3A] mt-1.5">
                        {t.totalTransferLabel} {formatRupiah(totalTransferIDR)}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        ({finalTotalLE} LE ÷ 2.6)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyRek}
                      className="flex items-center gap-1 bg-white border border-[#0F7A3A] text-[#0F7A3A] text-xs font-bold px-3 py-2 rounded-xl shrink-0"
                    >
                      {copiedRek ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> {t.copied}
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> {t.copy}
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Info Otomatis QRIS */}
                {paymentMethod === "QRIS" && (
                  <div className="mt-2.5 bg-[#f4ffeb] border border-[#b8e298] p-3 rounded-2xl text-center space-y-2">
                    <p className="text-xs font-bold text-[#0F7A3A]">
                      {t.scanQrisTitle}
                    </p>
                    <p className="text-xs font-extrabold text-slate-900 bg-white border border-[#cbeaa8] rounded-xl py-1.5 px-3 inline-block">
                      {t.totalPayRateLabel} {formatRupiah(totalTransferIDR)} (
                      {finalTotalLE} LE ÷ 2.6)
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
                      <Download className="w-3.5 h-3.5" /> {t.downloadQris}
                    </a>
                  </div>
                )}
              </div>

              {/* Catatan Umum */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.additionalNotesLabel}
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
                  <span>{t.subtotal}</span>
                  <span>{formatPrice(subtotalLE, subtotalIDR)}</span>
                </div>
                {orderType === "Delivery" && (
                  <div className="flex justify-between text-slate-600">
                    <span>
                      {t.deliveryFee} (
                      {deliveryArea === "Hay Sabi"
                        ? t.haySabi
                        : t.outsideHaySabi}
                      )
                    </span>
                    <span className="font-bold text-[#0F7A3A]">
                      {deliveryArea === "Luar Hay Sabi"
                        ? t.askAdmin
                        : ongkirLE === 0
                        ? t.free
                        : formatPrice(ongkirLE, ongkirIDR)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-extrabold text-sm text-slate-900 pt-1">
                  <span>{t.totalPay}</span>
                  <span className="text-[#0F7A3A]">
                    {paymentMethod === "InstaPay"
                      ? `${finalTotalLE} LE`
                      : paymentMethod === "QRIS" ||
                        paymentMethod === "Transfer BSI"
                      ? `${formatRupiah(totalTransferIDR)} (${finalTotalLE} LE)`
                      : formatPrice(finalTotalLE, finalTotalIDR)}
                  </span>
                </div>
                {(paymentMethod === "QRIS" ||
                  paymentMethod === "Transfer BSI") && (
                  <p className="text-[11px] text-end text-slate-500">
                    {t.rateNote(paymentMethod, finalTotalLE)}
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
                  ? t.submitting
                  : `${t.sendWa} (${
                      paymentMethod === "InstaPay"
                        ? `${finalTotalLE} LE`
                        : paymentMethod === "QRIS" ||
                          paymentMethod === "Transfer BSI"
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
