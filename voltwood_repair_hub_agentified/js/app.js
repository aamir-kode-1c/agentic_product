export class App {
  static fixedNow = null;
  static page = null;

  static now() {
    return App.fixedNow ? new Date(App.fixedNow) : new Date();
  }

  static constructor() {}
}

class RepairPage {
  constructor() {
    this.version = 0;
    this.bookings = new Map();
    this.services = [
      { id: "appliance-diagnostic", name: "Appliance diagnostic", category: "Appliances", price: 4800, duration: "60 min", specialties: ["washing machines", "dishwashers", "small appliances"], description: "Identify the fault and give a written repair or replacement recommendation." },
      { id: "cooling-repair", name: "Cooling and refrigeration", category: "Cooling", price: 6200, duration: "90 min", specialties: ["refrigerators", "freezers"], description: "Diagnosis for cooling loss, leaks and noisy compressors." },
      { id: "electrical-safety", name: "Electrical safety check", category: "Safety", price: 5500, duration: "75 min", specialties: ["outlets", "switches", "appliance cords"], description: "A safety-focused inspection for exposed wiring and electrical faults." },
    ];
    this.tools = [
      { id: "multimeter-kit", name: "Digital multimeter kit", fee: 800, category: "Electrical" },
      { id: "washing-machine-diagnostic", name: "Washing machine diagnostic kit", fee: 1200, category: "Appliances" },
    ];
    this.loans = [];
  }

  dateKey(offset) {
    const date = App.now();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + offset);
    return date.toISOString().slice(0, 10);
  }

  getState() {
    const now = App.now();
    return {
      today: now.toISOString().slice(0, 10),
      address: "14 Orchard Lane",
      phone: "555-0248",
      hours: "Tuesday-Saturday 8:30-17:30",
      services: this.services.map((service) => ({ ...service })),
      toolLibrary: this.tools.map((tool) => ({ ...tool })),
      availability: this.getAvailability(),
      bookings: this.publicBookings(),
      loans: this.loans.map((loan) => ({ ...loan })),
      pageVersion: this.version,
      latestBooking: null,
      unsupported: ["emergency electrical work", "gas appliance repair", "refrigerant handling", "in-home data recovery", "same-hour guaranteed arrival"],
    };
  }

  getAvailability() {
    return [1, 2, 3, 4, 5].map((offset) => ({
      date: this.dateKey(offset),
      times: ["09:00", "11:30", "14:00", "16:30"],
    }));
  }

  publicBookings() {
    return [...this.bookings.values()].map((booking) => ({
      code: booking.code,
      date: booking.date,
      time: booking.time,
      serviceId: booking.serviceId,
      status: booking.status,
    }));
  }

  catalogIds() {
    return this.services.map((service) => service.id);
  }

  toolIds() {
    return this.tools.map((tool) => tool.id);
  }

  diagnose(details) {
    const appliance = details.appliance;
    const symptom = details.symptom;
    const urgency = details.urgency;
    const result = {
      ok: true,
      appliance,
      symptom,
      urgency,
      safety: "If the item has exposed wiring, smoke, heat, burning smell or standing water near electrics, switch off power and do not test it.",
      checklist: [],
      recommendedServiceId: appliance === "refrigerator" ? "cooling-repair" : appliance === "washing-machine" || appliance === "dishwasher" ? "appliance-diagnostic" : "electrical-safety",
    };
    if (symptom === "leaking") {
      result.checklist = ["Switch off power and isolate the water supply", "Photograph the source from outside the unit", "Check whether the fault is a hose, seal or drain"];
    } else if (symptom === "not-starting") {
      result.checklist = ["Confirm the socket or outlet works", "Check the breaker and controls", "Do not open the appliance enclosure"];
    } else if (symptom === "unusual-noise") {
      result.checklist = ["Stop the cycle and unplug safely", "Check for loose external objects", "Note where and when the noise occurs"];
    } else if (symptom === "not-cooling") {
      result.checklist = ["Keep the door closed", "Check external vents for blockage", "Do not repeatedly restart the unit"];
    } else {
      result.checklist = ["Record when the problem happens", "Check the manual for visible reset instructions", "Photograph labels and error codes"];
    }
    return result;
  }

  assessRepairValue(details) {
    const supportedAppliances = ["washing-machine", "dishwasher", "refrigerator", "small-appliance"];
    if (!supportedAppliances.includes(details.appliance)) {
      return { ok: false, reason: "Choose a supported appliance.", field: "appliance" };
    }
    if (typeof details.repairQuote !== "number" || !Number.isFinite(details.repairQuote) || details.repairQuote < 0.01 || details.repairQuote > 100000) {
      return { ok: false, reason: "Enter a repair quote between $0.01 and $100,000.", field: "repairQuote" };
    }
    if (typeof details.replacementPrice !== "number" || !Number.isFinite(details.replacementPrice) || details.replacementPrice < 0.01 || details.replacementPrice > 100000) {
      return { ok: false, reason: "Enter a replacement price between $0.01 and $100,000.", field: "replacementPrice" };
    }

    const repairQuote = Math.round(details.repairQuote * 100) / 100;
    const replacementPrice = Math.round(details.replacementPrice * 100) / 100;
    const repairCostShare = repairQuote / replacementPrice;
    const recommendation = repairCostShare <= 0.4
      ? "repair-first"
      : repairCostShare <= 0.65
        ? "compare-options"
        : "replacement-consideration";

    return {
      ok: true,
      appliance: details.appliance,
      repairQuote,
      replacementPrice,
      repairCostSharePercent: Math.round(repairCostShare * 1000) / 10,
      priceDifference: Math.round((replacementPrice - repairQuote) * 100) / 100,
      recommendation,
      recommendedServiceId: details.appliance === "refrigerator" ? "cooling-repair" : "appliance-diagnostic",
      rule: "Voltwood demo heuristic: repair-first at 40% or less of replacement price; compare options up to 65%; otherwise consider replacement.",
      caveat: "This compares the supplied prices only. It does not account for repair lifespan, warranty, energy use, installation, parts, or personal priorities.",
    };
  }

  checkBooking(details) {
    if (!details.serviceId || !this.services.some((service) => service.id === details.serviceId)) {
      return { ok: false, reason: "Choose one of the listed repair services.", field: "serviceId" };
    }
    if (!details.date || !/^\d{4}-\d{2}-\d{2}$/.test(details.date)) {
      return { ok: false, reason: "Choose a booking date.", field: "date" };
    }
    if (!this.getAvailability().some((day) => day.date === details.date)) {
      return { ok: false, reason: "Choose one of the available dates.", field: "date" };
    }
    const day = this.getAvailability().find((entry) => entry.date === details.date);
    if (!day.times.includes(details.time)) {
      return { ok: false, reason: "Choose an available appointment time.", field: "time" };
    }
    if (!details.customerName?.trim()) {
      return { ok: false, reason: "Enter the customer name.", field: "customerName" };
    }
    if (!details.customerPhone?.trim()) {
      return { ok: false, reason: "Enter a phone number for the technician.", field: "customerPhone" };
    }
    if (details.expectedVersion !== this.version) {
      return { ok: false, reason: "The booking details changed. Read the current state and try again.", field: "expectedVersion" };
    }
    const service = this.services.find((entry) => entry.id === details.serviceId);
    return { ok: true, service, date: details.date, time: details.time, diagnosticFee: service.price, customerName: details.customerName.trim(), customerPhone: details.customerPhone.trim(), problem: details.problem?.trim() || "" };
  }

  bookDiagnostic(details) {
    const checked = this.checkBooking(details);
    if (!checked.ok) return checked;
    const code = `VR-${Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "X")}`;
    const booking = {
      code,
      lastName: details.lastName?.trim() || details.customerName.trim().split(/\s+/).at(-1),
      date: details.date,
      time: details.time,
      serviceId: details.serviceId,
      customerName: checked.customerName,
      customerPhone: checked.customerPhone,
      problem: checked.problem,
      fee: checked.diagnosticFee,
      status: "confirmed",
    };
    this.bookings.set(code, booking);
    this.version++;
    return { ok: true, code, date: booking.date, time: booking.time, serviceId: booking.serviceId, fee: booking.fee, status: booking.status };
  }

  lookUpBooking(details) {
    const code = details.code?.trim().toUpperCase();
    const lastName = details.lastName?.trim();
    if (!code || !lastName) return { ok: false, reason: "Enter both the booking code and last name.", field: "code" };
    const booking = this.bookings.get(code);
    if (!booking || booking.lastName.toLowerCase() !== lastName.toLowerCase()) {
      return { ok: false, reason: "No confirmed booking matched those details.", field: "code" };
    }
    return { ok: true, code: booking.code, date: booking.date, time: booking.time, serviceId: booking.serviceId, fee: booking.fee, status: booking.status };
  }

  cancelBooking(details) {
    const checked = this.lookUpBooking(details);
    if (!checked.ok) return checked;
    const booking = this.bookings.get(details.code.trim().toUpperCase());
    if (booking.status !== "confirmed") return { ok: false, reason: "This booking is no longer confirmed." };
    booking.status = "cancelled";
    this.version++;
    return { ok: true, code: booking.code, status: "cancelled" };
  }

  reserveTool(details) {
    if (!this.toolIds().includes(details.toolId)) return { ok: false, reason: "Choose a tool from the tool library.", field: "toolId" };
    if (!details.date || !this.getAvailability().some((day) => day.date === details.date)) return { ok: false, reason: "Choose an available loan date.", field: "date" };
    const tool = this.tools.find((entry) => entry.id === details.toolId);
    const loan = { toolId: tool.id, name: tool.name, date: details.date, fee: tool.fee, status: "reserved" };
    this.loans.push(loan);
    this.version++;
    return { ok: true, ...loan };
  }
}

RepairPage.prototype.constructor = RepairPage;
App.page = new RepairPage();
if (typeof window !== "undefined") {
  window.App = App;
}

function renderServices() {
  document.querySelector("#service-list").innerHTML = App.page.services.map((service) => `
    <article class="service-card">
      <span class="tag">${service.category}</span>
      <h3>${service.name}</h3>
      <p>${service.description}</p>
      <p><strong>$${(service.price / 100).toFixed(2)}</strong> diagnostic · ${service.duration}</p>
    </article>`).join("");
  const select = document.querySelector("#service");
  select.innerHTML = '<option value="">Choose a service</option>' + App.page.services.map((service) =>
    `<option value="${service.id}">${service.name} - $${(service.price / 100).toFixed(2)}</option>`).join("");
}

function renderTimes() {
  const date = document.querySelector("#booking-date").value;
  const day = App.page.getAvailability().find((entry) => entry.date === date);
  const select = document.querySelector("#booking-time");
  select.innerHTML = '<option value="">Choose a time</option>' + (day ? day.times : []).map((time) => `<option value="${time}">${time}</option>`).join("");
  updateSummary();
}

function updateSummary() {
  const service = App.page.services.find((entry) => entry.id === document.querySelector("#service").value);
  const date = document.querySelector("#booking-date").value;
  const time = document.querySelector("#booking-time").value;
  document.querySelector("#booking-summary").textContent = service
    ? `${service.name}: $${(service.price / 100).toFixed(2)} diagnostic${date ? ` on ${date}` : ""}${time ? ` at ${time}` : ""}.`
    : "Choose a service and date to see availability and the estimate.";
}

document.addEventListener("DOMContentLoaded", () => {
  renderServices();
  const dateInput = document.querySelector("#booking-date");
  dateInput.min = App.page.dateKey(1);
  dateInput.max = App.page.dateKey(5);

  document.querySelector("#service").addEventListener("change", updateSummary);
  dateInput.addEventListener("change", renderTimes);
  document.querySelector("#booking-time").addEventListener("change", updateSummary);

  document.querySelector("#diagnostic-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const result = App.page.diagnose({
      appliance: document.querySelector("#appliance").value,
      symptom: document.querySelector("#symptom").value,
      urgency: document.querySelector("#urgency").value,
    });
    const service = App.page.services.find((entry) => entry.id === result.recommendedServiceId);
    document.querySelector("#diagnostic-result").innerHTML = `
      ${result.urgency === "today" ? '<p class="urgency-alert"><strong>Do not delay if there is smoke, burning, flooding or exposed wiring.</strong></p>' : ""}
      <h3>Suggested next step</h3>
      <p><strong>${service.name}</strong> · $${(service.price / 100).toFixed(2)} diagnostic</p>
      <h3>Safe checklist</h3>
      <ul>${result.checklist.map((item) => `<li>${item}</li>`).join("")}</ul>
      <p class="muted">${result.safety}</p>`;
  });

  document.querySelector("#value-assessment-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const result = App.page.assessRepairValue({
      appliance: document.querySelector("#value-appliance").value,
      repairQuote: document.querySelector("#repair-quote").valueAsNumber,
      replacementPrice: document.querySelector("#replacement-price").valueAsNumber,
    });
    const output = document.querySelector("#value-assessment-result");
    if (!result.ok) {
      output.textContent = result.reason;
      return;
    }

    const recommendation = {
      "repair-first": "Repair looks financially promising",
      "compare-options": "Get one more perspective",
      "replacement-consideration": "Compare replacement carefully",
    }[result.recommendation];
    const difference = result.priceDifference >= 0
      ? `$${result.priceDifference.toFixed(2)} less than replacement`
      : `$${Math.abs(result.priceDifference).toFixed(2)} more than replacement`;
    output.innerHTML = `
      <p class="tag">Voltwood demo estimate</p>
      <h3>${recommendation}</h3>
      <p>Your repair quote is <strong>${result.repairCostSharePercent}%</strong> of the replacement price.</p>
      <p><strong>${difference}</strong> based on the numbers you entered.</p>
      <p>${result.rule}</p>
      <p class="muted">${result.caveat}</p>
      <p>If you choose repair and it succeeds, you may avoid replacing one appliance. This is a scenario, not a guaranteed outcome.</p>
      <a href="#services">Explore repair services</a>`;
  });

  document.querySelector("#booking-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const details = {
      serviceId: document.querySelector("#service").value,
      date: dateInput.value,
      time: document.querySelector("#booking-time").value,
      customerName: document.querySelector("#customer-name").value,
      customerPhone: document.querySelector("#customer-phone").value,
      problem: document.querySelector("#problem").value,
      expectedVersion: App.page.version,
    };
    const result = App.page.checkBooking(details);
    if (!result.ok) {
      document.querySelector("#booking-summary").textContent = result.reason;
      return;
    }
    const booked = App.page.bookDiagnostic(details);
    document.querySelector("#booking-summary").innerHTML = `<strong>Booked</strong><br>${result.service.name}<br>${result.date} at ${result.time}<br>$${(result.diagnosticFee / 100).toFixed(2)} diagnostic<br><strong>Code: ${booked.code}</strong>`;
  });

  document.querySelector("#manage-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const result = App.page.lookUpBooking({
      code: document.querySelector("#booking-code").value,
      lastName: document.querySelector("#booking-last-name").value,
    });
    document.querySelector("#manage-result").textContent = result.ok
      ? `${result.code}: ${result.status}, ${result.date} at ${result.time}, $${(result.fee / 100).toFixed(2)} diagnostic.`
      : result.reason;
  });
});
