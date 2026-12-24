(() => {
  const DATA_URLS = ["data/mock-input.json", "mock-input.json"];
  let allServices = [];
  let selectedServiceId = "";
  const sessionBookings = [];

  const gridEl = document.getElementById("services-grid");
  const statusBanner = document.getElementById("status-banner");
  const loadingState = document.getElementById("loading-state");
  const slotFilter = document.getElementById("slot-filter");
  const simulateFailToggle = document.getElementById("simulate-failure-toggle");
  const reloadBtn = document.getElementById("reload-services-btn");

  const bookingForm = document.getElementById("booking-form");
  const serviceSelect = document.getElementById("service-select");
  const nameInput = document.getElementById("customer-name");
  const dateInput = document.getElementById("booking-date");
  const slotSelect = document.getElementById("booking-slot");
  const simulateSubmitFail = document.getElementById("simulate-submit-fail");
  const formFeedback = document.getElementById("form-feedback");
  const bookingsList = document.getElementById("bookings-list");

  function setBanner(el, type, message) {
    el.className = `status-banner ${type}`;
    el.textContent = message;
  }

  function clearBanner(el) {
    el.className = "status-banner hidden";
    el.textContent = "";
  }

  function clearErrors() {
    for (const id of ["err-service", "err-name", "err-date", "err-slot"]) {
      document.getElementById(id).textContent = "";
    }
    for (const input of [serviceSelect, nameInput, dateInput, slotSelect]) {
      input.removeAttribute("aria-invalid");
    }
  }

  async function fetchServices() {
    clearBanner(statusBanner);
    loadingState.classList.remove("hidden");
    gridEl.innerHTML = "";

    try {
      if (simulateFailToggle.checked) {
        const res = await fetch("data/non-existent-endpoint.json");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      }

      let data = null;
      for (const url of DATA_URLS) {
        const res = await fetch(url);
        if (res.ok) {
          data = await res.json();
          break;
        }
      }

      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("Service catalog empty or not found.");
      }

      allServices = data;
      populateServiceDropdown();
      renderServices();
    } catch (err) {
      setBanner(
        statusBanner,
        "error",
        `Request failed: ${err.message} Uncheck "Simulate Failed Request (QA)" and click "Reload Services" to retry.`
      );
      serviceSelect.innerHTML = '<option value="">-- Unavailable --</option>';
    } finally {
      loadingState.classList.add("hidden");
    }
  }

  function populateServiceDropdown() {
    serviceSelect.innerHTML = '<option value="">-- Choose a service --</option>';
    for (const svc of allServices) {
      const opt = document.createElement("option");
      opt.value = svc.service_id;
      opt.textContent = `${svc.service_id} — ${svc.name} (${svc.duration_min} min, ₹${svc.price}, ${svc.available_slot})`;
      serviceSelect.appendChild(opt);
    }
    if (selectedServiceId) {
      serviceSelect.value = selectedServiceId;
    }
  }

  function renderServices() {
    const filter = slotFilter.value;
    const filtered = filter === "all"
      ? allServices
      : allServices.filter((s) => s.available_slot === filter);

    gridEl.innerHTML = "";

    if (filtered.length === 0) {
      gridEl.innerHTML = '<p class="muted">No services match the selected slot.</p>';
      return;
    }

    for (const svc of filtered) {
      const card = document.createElement("article");
      card.className = `service-card${svc.service_id === selectedServiceId ? " selected" : ""}`;
      card.setAttribute("role", "listitem");

      card.innerHTML = `
        <div><span class="badge">${svc.service_id}</span></div>
        <h3>${svc.name}</h3>
        <div class="service-meta">
          <span><strong>Duration:</strong> ${svc.duration_min} min</span>
          <span><strong>Price:</strong> ₹${svc.price}</span>
          <span><strong>Slot:</strong> ${svc.available_slot}</span>
        </div>
        <button type="button" class="btn btn-secondary" data-service-id="${svc.service_id}">
          Select ${svc.service_id}
        </button>
      `;

      card.querySelector("button").addEventListener("click", () => {
        selectedServiceId = svc.service_id;
        serviceSelect.value = svc.service_id;
        slotSelect.value = svc.available_slot;
        renderServices();
        nameInput.focus();
      });

      gridEl.appendChild(card);
    }
  }

  function validateForm() {
    clearErrors();
    clearBanner(formFeedback);

    let firstInvalid = null;

    if (!serviceSelect.value) {
      document.getElementById("err-service").textContent = "Please choose a service.";
      serviceSelect.setAttribute("aria-invalid", "true");
      firstInvalid = firstInvalid || serviceSelect;
    }

    const nameVal = nameInput.value.trim();
    if (nameVal.length < 2) {
      document.getElementById("err-name").textContent = "Enter a synthetic name (at least 2 characters).";
      nameInput.setAttribute("aria-invalid", "true");
      firstInvalid = firstInvalid || nameInput;
    }

    if (!dateInput.value) {
      document.getElementById("err-date").textContent = "Please select a preferred date.";
      dateInput.setAttribute("aria-invalid", "true");
      firstInvalid = firstInvalid || dateInput;
    }

    if (!slotSelect.value) {
      document.getElementById("err-slot").textContent = "Please select a time slot.";
      slotSelect.setAttribute("aria-invalid", "true");
      firstInvalid = firstInvalid || slotSelect;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      setBanner(formFeedback, "error", "Please fix the highlighted fields before submitting.");
      return false;
    }

    const svc = allServices.find((s) => s.service_id === serviceSelect.value);
    if (svc && slotSelect.value !== svc.available_slot) {
      document.getElementById("err-slot").textContent =
        `Selected slot (${slotSelect.value}) does not match ${svc.service_id}'s available slot (${svc.available_slot}).`;
      slotSelect.setAttribute("aria-invalid", "true");
      slotSelect.focus();
      setBanner(formFeedback, "error", "Constraint violation: time slot mismatch for the selected service.");
      return false;
    }

    return true;
  }

  function renderBookings() {
    if (sessionBookings.length === 0) {
      bookingsList.innerHTML = '<li class="muted">No simulated bookings yet.</li>';
      return;
    }
    bookingsList.innerHTML = sessionBookings
      .map(
        (b) =>
          `<li><strong>${b.service_id}</strong> (${b.name}) — ${b.date} at ${b.slot} for <em>${b.customer}</em></li>`
      )
      .join("");
  }

  bookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (simulateSubmitFail.checked) {
      setBanner(
        formFeedback,
        "error",
        "Simulated network error (503 Service Unavailable). Booking was not saved. Please retry."
      );
      return;
    }

    const svc = allServices.find((s) => s.service_id === serviceSelect.value);
    sessionBookings.unshift({
      service_id: svc.service_id,
      name: svc.name,
      customer: nameInput.value.trim(),
      date: dateInput.value,
      slot: slotSelect.value
    });

    renderBookings();
    setBanner(
      formFeedback,
      "success",
      `Simulated booking confirmed for ${svc.service_id} on ${dateInput.value} at ${slotSelect.value}.`
    );
    bookingForm.reset();
    selectedServiceId = "";
    renderServices();
  });

  slotFilter.addEventListener("change", renderServices);
  reloadBtn.addEventListener("click", fetchServices);
  simulateFailToggle.addEventListener("change", fetchServices);

  dateInput.min = new Date().toISOString().split("T")[0];
  fetchServices();
})();
    
