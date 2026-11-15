"use strict";

const produkUmkm = [
  {
    nama: "Coffee Mint",
    kategori: "Coffee",
    harga: 25000,
    stok: 12,
    unggulan: true,
    deskripsi: "Kopi dengan perpaduan mint yang menenangkan.",
    gambar: "assets/images/coffe mint.jpeg",
  },
  {
    nama: "Cold Coffee Mint",
    kategori: "Cold",
    harga: 25000,
    stok: 4,
    unggulan: true,
    deskripsi: "Kopi dingin dengan perpaduan mint yang menyegarkan.",
    gambar: "assets/images/cold coffe mint.jpeg",
  },
  {
    nama: "Cold Brew Aren",
    kategori: "Cold",
    harga: 22000,
    stok: 6,
    unggulan: false,
    deskripsi: "Cold brew dengan rasa manis gula aren.",
    gambar: "assets/images/cold brew aren.jpeg",
  },
  {
    nama: "Kopi Tubruk Signature",
    kategori: "Coffee",
    harga: 45000,
    stok: 10,
    unggulan: true,
    deskripsi: "Kopi tubruk dengan cita rasa khas.",
    gambar: "assets/images/tubruk signature.jpeg",
  },
  {
    nama: "Affogato Coffee",
    kategori: "Coffee",
    harga: 28000,
    stok: 0,
    unggulan: false,
    deskripsi: "Kopi dengan perpaduan es krim yang lembut.",
    gambar: "assets/images/affogatto coffe.jpeg",
  },
  {
    nama: "Caramel Macchiato",
    kategori: "Coffee",
    harga: 30000,
    stok: 8,
    unggulan: false,
    deskripsi: "Kopi susu dengan rasa karamel yang manis.",
    gambar: "assets/images/caramel machiato.jpeg",
  },
  {
    nama: "Hot Chocolate",
    kategori: "Chocolate",
    harga: 24000,
    stok: 7,
    unggulan: false,
    deskripsi: "Cokelat hangat dengan rasa manis dan creamy.",
    gambar: "assets/images/hot chocolate.jpeg",
  },
  {
    nama: "Strawberry Latte",
    kategori: "Latte",
    harga: 27000,
    stok: 5,
    unggulan: false,
    deskripsi: "Latte dengan rasa stroberi yang segar.",
    gambar: "assets/images/srawberry latte.jpeg",
  },
];
function statusStok(stok) {
  if (stok <= 0) {
    return { label: "Stok habis", className: "empty" };
  }

  if (stok <= 5) {
    return { label: "Stok terbatas", className: "warning" };
  }

  return { label: "Tersedia", className: "" };
}

function formatRupiah(harga) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(harga);
}

function buatElemenProduk(produk, tampilkanGambar = false) {
  const card = document.createElement("article");
  card.classList.add(tampilkanGambar ? "product-card" : "js-product-card");

  if (tampilkanGambar) {
    const image = document.createElement("img");
    image.src = produk.gambar;
    image.alt = produk.nama;
    image.width = 640;
    image.height = 360;
    image.loading = "lazy";
    card.append(image);
  }

  const title = document.createElement("h3");
  title.textContent = produk.nama;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = produk.kategori;

  const description = document.createElement("p");
  description.textContent = produk.deskripsi;

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatRupiah(produk.harga);

  const stockStatus = statusStok(produk.stok);
  const stock = document.createElement("span");
  stock.classList.add("stock-badge");
  if (stockStatus.className) {
    stock.classList.add(stockStatus.className);
  }
  stock.textContent = stockStatus.label;

  card.append(title, category, description, price, stock);

  if (!tampilkanGambar) {
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Sembunyikan";
    removeButton.classList.add("ghost-button");
    removeButton.addEventListener("click", () => {
      card.remove();
      console.log(`Kartu produk "${produk.nama}" disembunyikan.`);
      const produkStatus = document.querySelector("#produk-status");
      if (produkStatus) {
        produkStatus.textContent =
          "Satu kartu disembunyikan dari tampilan sementara.";
      }
    });
    card.append(removeButton);
  }

  return card;
}

function buatEmptyState(kategori) {
  const message = document.createElement("p");
  message.classList.add("empty-state");
  message.textContent = `Belum ada produk dalam kategori ${kategori}.`;
  return message;
}

function renderProduk(kategoriAktif = "Semua") {
  const produkGrid = document.querySelector("#produk-grid");
  const produkStatus = document.querySelector("#produk-status");
  const gridLokal = document.querySelector("#produk-dinamis");
  const ringkasan = document.querySelector("#produk-ringkasan");
  const unggulan = document.querySelector("#produk-unggulan");

  if (produkGrid && produkStatus) {
    const produkTampil = kategoriAktif === "Semua"
      ? produkUmkm
      : produkUmkm.filter((produk) => produk.kategori === kategoriAktif);

    produkGrid.replaceChildren();

    if (produkTampil.length === 0) {
      produkGrid.append(buatEmptyState(kategoriAktif));
      produkStatus.textContent = "0 produk ditemukan.";
    } else {
      produkTampil.forEach((produk) => {
        produkGrid.append(buatElemenProduk(produk, true));
      });
      produkStatus.textContent = `${produkTampil.length} produk ditampilkan.`;
    }
  }

  if (gridLokal && ringkasan && unggulan) {
    const produkTersedia = produkUmkm.filter((produk) => produk.stok > 0);
    const produkUnggulan = produkTersedia.find((produk) => produk.unggulan);

    gridLokal.replaceChildren(
      ...produkTersedia.map((produk) => buatElemenProduk(produk)),
    );
    ringkasan.textContent = `${produkTersedia.length} produk tersedia dari ${produkUmkm.length} data.`;
    unggulan.textContent = produkUnggulan
      ? `Produk unggulan: ${produkUnggulan.nama}`
      : "Belum ada produk unggulan.";
  }
}

function inisialisasiKatalog() {
  const tombolFilter = document.querySelectorAll(".filter-button[data-filter]");

  tombolFilter.forEach((tombol) => {
    tombol.addEventListener("click", () => {
      tombolFilter.forEach((item) => {
        const aktif = item === tombol;
        item.classList.toggle("is-active", aktif);
        item.setAttribute("aria-pressed", String(aktif));
      });

      renderProduk(tombol.dataset.filter);
    });
  });

  renderProduk();
}

document.addEventListener("DOMContentLoaded", inisialisasiKatalog);
