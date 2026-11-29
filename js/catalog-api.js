const DATA_URL = "data/products.json";
const catalogStatus = document.querySelector("#catalog-status");
const katalogGrid = document.querySelector("#produk-grid");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

console.log("data/products.json");
console.log("catalog-status", catalogStatus);
console.log("produk-grid", katalogGrid);  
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

  // Set aria-busy attribute to indicate loading state for accessibility
  const isLoading = state === "loading";
  katalogGrid.setAttribute("aria-busy", String(isLoading));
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
    katalogGrid.replaceChildren();
    produkGrid.replaceChildren();
    produkRingkasan.textContent = "Data produk tidak dapat dimuat.";
    produkUnggulan.textContent =
      "Produk unggulan tidak tersedia karena data gagal dimuat.";
    setStatus("error", `Gagal memuat produk: ${message}`);
  }
}

function createEmptyState() {
  const message = document.createElement("p");
  message.classList.add("empty-state");
  message.textContent = `Belum ada produk dalam kategori ${activeCategory}.`;
  return message;
}

function createProductCard(product, isCatalogCard = false) {
  const card = document.createElement("article");
  card.classList.add(isCatalogCard ? "product-card" : "js-product-card");
  card.setAttribute("aria-label", `Produk: ${product.name}`);
  const title = document.createElement("h3");
  title.textContent = product.name;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = product.category;

  const description = document.createElement("p");
  description.textContent = product.description;

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(product.price);

  const stock = document.createElement("span");
  stock.classList.add("stock-badge");
  if (product.stock <= 0) {
    stock.classList.add("empty");
    stock.textContent = "Stok habis";
  } else if (product.stock <= 5) {
    stock.classList.add("warning");
    stock.textContent = "Stok terbatas";
  } else {
    stock.textContent = "Tersedia";
  }

  card.append(title, category, description, price, stock);
  return card;
}

function renderProducts(items) {
  katalogGrid.replaceChildren();
  produkGrid.replaceChildren();

  const featuredProduct = products.find(
    (product) => product.featured && product.stock > 0,
  );
  const availableProducts = items.filter((product) => product.stock > 0);
  produkUnggulan.textContent = featuredProduct
    ? `Produk unggulan: ${featuredProduct.name}`
    : "Belum ada produk unggulan.";

  if (items.length === 0) {
    katalogGrid.append(createEmptyState());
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

  items.forEach((product) => {
    katalogGrid.append(createProductCard(product, true));
  });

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