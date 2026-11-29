const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview-form");
const formFeedback = document.querySelector("#form-feedback");
const STORAGE_KEY = "cangkir-jeda-form-kontak-v1";
const fieldIds = [
  "nama",
  "email",
  "telepon",
  "kategori",
  "paket",
  "pesan",
  "setuju",
];
const fields = form
  ? fieldIds
      .map((id) => form.querySelector(`#${id}`))
      .filter(
        (field) =>
          field instanceof HTMLInputElement ||
          field instanceof HTMLSelectElement ||
          field instanceof HTMLTextAreaElement,
      )
  : [];
const topikInputs = form
  ? Array.from(form.querySelectorAll('input[name="topik"]'))
  : [];

function getFieldError(field) {
  const validity = field.validity;
  const requiredMessages = {
    nama: "Nama lengkap wajib diisi.",
    email: "Email wajib diisi.",
    telepon: "Nomor WhatsApp wajib diisi.",
    kategori: "Pilih kategori yang diminati.",
    paket: "Pilih paket atau produk yang diminati.",
    pesan: "Pesan wajib diisi.",
    setuju: "Anda harus menyetujui penggunaan data.",
  };

  if (validity.valueMissing) {
    return requiredMessages[field.id] ?? `${field.name} wajib diisi.`;
  }
  if (validity.typeMismatch) return "Masukkan alamat email dengan format nama@domain.com.";
  if (validity.tooShort) {
    const label = field.id === "nama" ? "Nama lengkap" : "Pesan";
    return `${label} harus berisi minimal ${field.minLength} karakter.`;
  }
  if (validity.patternMismatch) {
    return "Masukkan nomor WhatsApp dengan format 0812 3456 7890 atau +6281234567890.";
  }

  return "";
}

function tampilkanError(field, pesan) {
  const error = document.querySelector(`#${field.id}-error`);
  field.setCustomValidity(pesan);
  field.setAttribute("aria-invalid", pesan ? "true" : "false");

  if (error) {
    error.textContent = pesan;
    error.hidden = !pesan;
  }
}

function validasiField(field) {
  field.setCustomValidity("");
  const pesan = getFieldError(field);
  tampilkanError(field, pesan);
  return pesan === "";
}

function validasiRadioGroup(inputs) {
  const radios = Array.from(inputs);
  const fieldset = radios[0]?.closest("fieldset");
  const error = fieldset?.querySelector(".field-error");
  const dipilih = radios.some((radio) => radio.checked);
  const wajib = radios.some((radio) => radio.required);
  const pesan = !wajib || dipilih
    ? ""
    : radios[0]?.name === "metode_pesanan"
      ? "Pilih metode pesanan: Dine in atau Take away."
      : "Pilih topik pertanyaan: Informasi produk, Status pesanan, atau Kerja sama.";

  radios.forEach((radio) => {
    radio.setCustomValidity("");
    radio.setAttribute("aria-invalid", pesan ? "true" : "false");
  });

  if (pesan) {
    radios.find((radio) => radio.required)?.setCustomValidity(pesan);
  }

  if (error) {
    error.textContent = pesan;
    error.hidden = !pesan;
  }

  return pesan === "";
}

if (form) {
  form.addEventListener("input", (event) => {
    const control = event.target;

    if (
      (control instanceof HTMLInputElement ||
        control instanceof HTMLTextAreaElement) &&
      control.type !== "radio" &&
      control.type !== "checkbox"
    ) {
      validasiField(control);
    }
  });

  form.addEventListener("change", (event) => {
    const control = event.target;

    if (
      control instanceof HTMLInputElement &&
      control.type === "radio"
    ) {
      const fieldset = control.closest("fieldset");
      if (fieldset) {
        validasiRadioGroup(fieldset.querySelectorAll('input[type="radio"]'));
      }
    } else if (
      (control instanceof HTMLInputElement ||
        control instanceof HTMLSelectElement) &&
      (control.type === "checkbox" ||
        control instanceof HTMLSelectElement)
    ) {
      validasiField(control);
    }
  });
}

function tampilkanPreview() {
  const data = new FormData(form);
  preview.textContent = [
    `Nama: ${data.get("nama")}`,
    `Email: ${data.get("email")}`,
    `Telepon: ${data.get("telepon")}`,
    `Paket: ${data.get("paket")}`,
    `Topik: ${data.get("topik")}`,
    `Pesan: ${data.get("pesan")}`,
  ].join("\n");

  if (formFeedback) {
    formFeedback.textContent = "Form valid. Preview berhasil dibuat.";
    formFeedback.classList.add("success");
  }
}

function laporkanErrorPenyimpanan(error) {
  if (
    !(error instanceof DOMException) ||
    !["QuotaExceededError", "SecurityError"].includes(error.name)
  ) {
    throw error;
  }

  console.warn("Data form tidak dapat disimpan di browser.", error);
  if (formFeedback) {
    formFeedback.textContent = "Data tidak dapat disimpan di browser ini.";
    formFeedback.classList.remove("success");
  }
}

function simpanDataForm() {
  const values = {};
  new FormData(form).forEach((value, name) => {
    values[name] = value;
  });

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ values, savedAt: new Date().toISOString() }),
    );
  } catch (error) {
    laporkanErrorPenyimpanan(error);
    return false;
  }

  return true;
}

function muatDataForm() {
  let serialized;

  try {
    serialized = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    laporkanErrorPenyimpanan(error);
    return;
  }

  if (!serialized) return;

  let record;
  try {
    record = JSON.parse(serialized);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;

    console.warn("Data tersimpan tidak valid.", error);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (storageError) {
      laporkanErrorPenyimpanan(storageError);
      return;
    }

    if (formFeedback) {
      formFeedback.textContent = "Data tersimpan sebelumnya rusak dan dihapus.";
      formFeedback.classList.remove("success");
    }
    return;
  }

  if (
    !record ||
    typeof record !== "object" ||
    Array.isArray(record) ||
    !record.values ||
    typeof record.values !== "object" ||
    Array.isArray(record.values)
  ) {
    if (formFeedback) {
      formFeedback.textContent = "Data tersimpan sebelumnya memiliki format tidak valid.";
      formFeedback.classList.remove("success");
    }
    return;
  }

  Array.from(form.elements).forEach((control) => {
    if (!control.name) return;

    const savedValue = record.values[control.name];
    if (control.type === "radio") {
      control.checked = savedValue === control.value;
    } else if (control.type === "checkbox") {
      control.checked = savedValue === "on";
    } else if (typeof savedValue === "string") {
      if (
        control instanceof HTMLSelectElement &&
        !Array.from(control.options).some((option) => option.value === savedValue)
      ) {
        return;
      }

      control.value = savedValue;
    }
  });

  if (form.checkValidity()) {
    tampilkanPreview();
    if (formFeedback) {
      formFeedback.textContent = "Data tersimpan sebelumnya berhasil dimuat.";
      formFeedback.classList.add("success");
    }
  } else if (formFeedback) {
    formFeedback.textContent =
      "Data tersimpan dimuat. Periksa kembali sebelum menampilkan preview.";
    formFeedback.classList.remove("success");
  }
}

const navigation = document.querySelector(".nav");

if (navigation) {
  const navigationLinks = navigation.querySelector("ul");
  const brand = navigation.querySelector(".brand");

  if (navigationLinks && brand) {
    const toggle = document.createElement("button");

    toggle.className = "nav-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", "Buka menu navigasi");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "menu-navigasi");
    navigationLinks.id = "menu-navigasi";
    navigation.classList.add("has-toggle");
    brand.insertAdjacentElement("afterend", toggle);

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute(
        "aria-label",
        isOpen ? "Tutup menu navigasi" : "Buka menu navigasi",
      );
      navigation.classList.toggle("is-open", isOpen);
    });

    navigationLinks.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) {
        navigation.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Buka menu navigasi");
      }
    });
  }
}

if (form && preview) {
  muatDataForm();

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const hasilValidasiField = fields.map((field) => validasiField(field));
    const semuaValid = hasilValidasiField.every(Boolean);
    const metodeInputs = form.querySelectorAll(
      'input[name="metode_pesanan"]',
    );
    const metodeValid = validasiRadioGroup(metodeInputs);
    const topikValid = validasiRadioGroup(topikInputs);

    if (
      !semuaValid ||
      !metodeValid ||
      !topikValid ||
      !form.checkValidity()
    ) {
      form.reportValidity();
      form.querySelector(":invalid")?.focus();
      return;
    }

    tampilkanPreview();
    if (simpanDataForm() && formFeedback) {
      formFeedback.textContent =
        "Preview berhasil dibuat. Data tersimpan di browser ini.";
      formFeedback.classList.add("success");
    }
  });
}
