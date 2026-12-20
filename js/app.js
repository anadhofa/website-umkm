"use strict";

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
    image.src = produk.image;
    image.alt = produk.name;
    image.width = 640;
    image.height = 360;
    image.loading = "lazy";
    card.append(image);
  }

  const title = document.createElement("h3");
  title.textContent = produk.name;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = produk.category;

  const description = document.createElement("p");
  description.textContent = produk.description;

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatRupiah(produk.price);

  const stockStatus = statusStok(produk.stock);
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
      console.log(`Kartu produk "${produk.name}" disembunyikan.`);
      const produkStatus = document.querySelector("#catalog-status");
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
  const produkStatus = document.querySelector("#catalog-status");
  const gridLokal = document.querySelector("#produk-dinamis");
  const ringkasan = document.querySelector("#produk-ringkasan");
  const unggulan = document.querySelector("#produk-unggulan");

  if (produkGrid && produkStatus) { //untuk menampilkan produk di halaman katalog
    const produkTampil = kategoriAktif === "Semua"
      ? produkUmkm
      : produkUmkm.filter((produk) => produk.category === kategoriAktif);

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
    const produkTersedia = produkUmkm.filter((produk) => produk.stock > 0);
    const produkUnggulan = produkTersedia.find((produk) => produk.featured);

    gridLokal.replaceChildren(
      ...produkTersedia.map((produk) => buatElemenProduk(produk)),
    );
    ringkasan.textContent = `${produkTersedia.length} produk tersedia dari ${produkUmkm.length} data.`;
    unggulan.textContent = produkUnggulan
      ? `Produk unggulan: ${produkUnggulan.name}`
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
