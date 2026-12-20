// untuk memuat data produk dari file JSON dan menampilkan di halaman web
const DATA_URL = "data/products.json";
const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

console.log("data/products.json");
console.log("catalog-status", catalogStatus);
console.log("produk-dinamis", produkGrid);
console.log("produk-ringkasan", produkRingkasan);
console.log("produk-unggulan", produkUnggulan);
console.log("tombolFilter", tombolFilter);

let products = [];
let activeCategory = "Semua";

function setStatus(state, message) {
  catalogStatus.className = "catalog-status";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;

  // untuk mengatur atribut aria-busy pada grid produk saat memuat data
  const isLoading = state === "loading";
  produkGrid.setAttribute("aria-busy", String(isLoading));
}

function isValidProduct(product) {
  return (
    product !== null &&
    typeof product === "object" &&
    typeof product.name === "string" &&
    product.name.trim() !== "" &&
    typeof product.category === "string" &&
    typeof product.description === "string" &&
    Number.isFinite(product.price) &&
    Number.isFinite(product.stock) &&
    typeof product.featured === "boolean"
  );
}

async function loadProducts() {
  try {
    setStatus("loading", "Memuat data produk...");

    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data) || !data.every(isValidProduct)) {
      throw new Error("Format data produk tidak valid.");
    }

    products = data;
    applyFilter(activeCategory);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    produkGrid.replaceChildren();
    produkRingkasan.textContent = "Data produk tidak dapat dimuat.";
    produkUnggulan.textContent =
      "Produk unggulan tidak tersedia karena data gagal dimuat.";
    setStatus("error", `Gagal memuat produk: ${message}`);
  }
}

function createEmptyState() {
  const column = document.createElement("div");
  column.classList.add("col-12");
  const message = document.createElement("p");
  message.classList.add("empty-state");
  message.textContent = `Belum ada produk dalam kategori ${activeCategory}.`;
  column.append(message);
  return column;
}

function createProductCard(product) {
  const column = document.createElement("article");
  column.classList.add("col-md-6", "col-lg-4");
  column.setAttribute("aria-label", `Produk: ${product.name}`);

  const card = document.createElement("div");
  card.classList.add("card", "js-product-card", "h-100", "shadow-sm");
  const body = document.createElement("div");
  body.classList.add("card-body", "d-flex", "flex-column", "gap-2");

  const title = document.createElement("h3");
  title.classList.add("h5", "card-title");
  title.textContent = product.name;

  const category = document.createElement("p");
  category.classList.add("category-note", "card-text");
  category.textContent = product.category;

  const description = document.createElement("p");
  description.classList.add("card-text");
  description.textContent = product.description;

  const price = document.createElement("p");
  price.classList.add("price", "mb-3");
  price.textContent = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(product.price);

  const stock = document.createElement("span");
  stock.classList.add("badge", "stock-badge");
  if (product.stock <= 0) {
    stock.classList.add("empty");
    stock.textContent = "Stok habis";
  } else if (product.stock <= 5) {
    stock.classList.add("warning");
    stock.textContent = "Stok terbatas";
  } else {
    stock.textContent = "Tersedia";
  }

  body.append(title, category, description, price, stock);
  card.append(body);
  column.append(card);
  return column;
}

function renderProducts(items) {
  produkGrid.replaceChildren();

  const featuredProduct = products.find(
    (product) => product.featured && product.stock > 0,
  );
  const availableProducts = items.filter((product) => product.stock > 0);
  produkUnggulan.textContent = featuredProduct
    ? `Produk unggulan: ${featuredProduct.name}`
    : "Belum ada produk unggulan.";

  if (items.length === 0) {
    produkGrid.append(createEmptyState());
    produkRingkasan.textContent = products.length === 0
      ? "Belum ada data produk."
      : `0 produk ditemukan dalam kategori ${activeCategory}.`;
    setStatus(
      "empty",
      products.length === 0
        ? "Data produk kosong."
        : `Tidak ada produk dalam kategori ${activeCategory}.`,
    );
    return;
  }

  if (availableProducts.length === 0) {
    produkGrid.append(createEmptyState());
  } else {
    availableProducts.forEach((product) => {
      produkGrid.append(createProductCard(product));
    });
  }

  const availableCount = availableProducts.length;
  produkRingkasan.textContent = activeCategory === "Semua"
    ? `${availableCount} produk tersedia dari ${products.length} data.`
    : `${availableCount} dari ${items.length} produk dalam kategori ${activeCategory} tersedia.`;
  setStatus(
    "success",
    activeCategory === "Semua"
      ? `${products.length} produk berhasil dimuat.`
      : `${items.length} produk ditampilkan dalam kategori ${activeCategory}.`,
  );
}

function applyFilter(category) {
  activeCategory = category;
  const filtered =
    category === "Semua"
      ? products
      : products.filter((product) => product.category === category);

  renderProducts(filtered);
}

tombolFilter.forEach((button) => {
  button.addEventListener("click", () => {
    tombolFilter.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });
    applyFilter(button.dataset.filter || "Semua");
  });
});

loadProducts();