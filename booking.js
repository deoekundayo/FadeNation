const year = document.getElementById("year");
const bookingForm = document.getElementById("bookingForm");
const bookingStatus = document.getElementById("bookingStatus");
const bookingSummary = document.getElementById("bookingSummary");
const appointmentDateInput = document.getElementById("appointmentDate");
const timeSlotsContainer = document.getElementById("timeSlots");
const timeSlotHint = document.getElementById("timeSlotHint");
const calendarMonthLabel = document.getElementById("calendarMonthLabel");
const calendarDays = document.getElementById("calendarDays");
const calendarPrevBtn = document.getElementById("calendarPrevBtn");
const calendarNextBtn = document.getElementById("calendarNextBtn");
const servicesCount = document.getElementById("servicesCount");
const servicesHint = document.getElementById("servicesHint");
const stepBackBtn = document.getElementById("stepBackBtn");
const stepNextBtn = document.getElementById("stepNextBtn");
const stepItems = document.querySelectorAll(".step-item");
const stepPanels = document.querySelectorAll(".step-panel");
const serviceButtons = document.querySelectorAll(".booking-service-btn");
const barberButtons = document.querySelectorAll(".barber-btn");

const MAX_SERVICES = 4;
const SLOT_INTERVAL_MINUTES = 30;

const hoursByWeekday = {
  0: { start: "10:00", end: "16:00" },
  1: { start: "09:00", end: "19:00" },
  2: { start: "09:00", end: "19:00" },
  3: { start: "09:00", end: "19:00" },
  4: { start: "09:00", end: "19:00" },
  5: { start: "09:00", end: "20:00" },
  6: { start: "08:00", end: "18:00" },
};

const state = {
  step: 1,
  services: [],
  barber: "",
  date: "",
  time: "",
  visibleMonth: null,
};

const today = new Date();
const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
  today.getDate(),
).padStart(2, "0")}`;

const toMinutes = (value) => {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
};

const formatMinutes = (minutes) => {
  const hours24 = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(mins).padStart(2, "0")} ${suffix}`;
};

const formatDatePretty = (dateString) => {
  if (!dateString) return "Not selected";
  const [yearPart, monthPart, dayPart] = dateString.split("-").map(Number);
  return new Date(yearPart, monthPart - 1, dayPart).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const toIsoDate = (date) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(
    2,
    "0",
  )}`;
};

const createDateFromInput = (dateString) => {
  const [yearPart, monthPart, dayPart] = dateString.split("-").map(Number);
  return new Date(yearPart, monthPart - 1, dayPart);
};

const isToday = (date) => {
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
};

const getServiceByName = (name) => {
  return Array.from(serviceButtons).find((button) => button.dataset.service === name);
};

const isBeforeToday = (date) => {
  const candidate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return candidate < dayStart;
};

const renderCalendar = () => {
  if (!calendarDays || !calendarMonthLabel || !state.visibleMonth) return;

  calendarDays.innerHTML = "";
  const monthStart = new Date(state.visibleMonth.getFullYear(), state.visibleMonth.getMonth(), 1);
  const monthLabel = monthStart.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  calendarMonthLabel.textContent = monthLabel;

  const firstWeekday = monthStart.getDay();
  const daysInMonth = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate();
  const prevMonthDays = new Date(monthStart.getFullYear(), monthStart.getMonth(), 0).getDate();

  for (let index = 0; index < 42; index += 1) {
    let dateValue;
    let dayNumber;
    let inCurrentMonth = true;

    if (index < firstWeekday) {
      inCurrentMonth = false;
      dayNumber = prevMonthDays - firstWeekday + index + 1;
      dateValue = new Date(monthStart.getFullYear(), monthStart.getMonth() - 1, dayNumber);
    } else if (index >= firstWeekday + daysInMonth) {
      inCurrentMonth = false;
      dayNumber = index - (firstWeekday + daysInMonth) + 1;
      dateValue = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, dayNumber);
    } else {
      dayNumber = index - firstWeekday + 1;
      dateValue = new Date(monthStart.getFullYear(), monthStart.getMonth(), dayNumber);
    }

    const isoDate = toIsoDate(dateValue);
    const dayButton = document.createElement("button");
    dayButton.type = "button";
    dayButton.className = "calendar-day";
    dayButton.textContent = String(dayNumber);
    dayButton.setAttribute("aria-label", dateValue.toDateString());

    if (!inCurrentMonth) {
      dayButton.classList.add("outside-month");
    }

    if (toIsoDate(dateValue) === todayIso) {
      dayButton.classList.add("today");
    }

    if (state.date === isoDate) {
      dayButton.classList.add("active");
      dayButton.setAttribute("aria-pressed", "true");
    } else {
      dayButton.setAttribute("aria-pressed", "false");
    }

    if (isBeforeToday(dateValue)) {
      dayButton.disabled = true;
      dayButton.classList.add("disabled");
    } else {
      dayButton.addEventListener("click", () => {
        state.date = isoDate;
        state.time = "";
        if (appointmentDateInput) {
          appointmentDateInput.value = isoDate;
        }
        renderCalendar();
        renderTimeSlots();
        renderBookingSummary();
        timeSlotHint.textContent = "";
      });
    }

    calendarDays.appendChild(dayButton);
  }
};

const updateServicesUI = () => {
  servicesCount.textContent = `${state.services.length} service${state.services.length === 1 ? "" : "s"} selected`;
  servicesHint.textContent = state.services.length === MAX_SERVICES ? "Max services selected." : "";

  serviceButtons.forEach((button) => {
    const serviceName = button.dataset.service;
    const isSelected = state.services.includes(serviceName);
    button.classList.toggle("active", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
};

const updateBarberUI = () => {
  barberButtons.forEach((button) => {
    const isSelected = button.dataset.barber === state.barber;
    button.classList.toggle("active", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
};

const updateStepUI = () => {
  stepItems.forEach((stepItem, index) => {
    const itemStep = index + 1;
    stepItem.classList.toggle("active", itemStep === state.step);
    stepItem.classList.toggle("done", itemStep < state.step);
  });

  stepPanels.forEach((panel) => {
    const panelStep = Number(panel.dataset.step);
    panel.classList.toggle("active", panelStep === state.step);
  });

  stepBackBtn.disabled = state.step === 1;

  if (state.step === 4) {
    stepNextBtn.style.display = "none";
  } else {
    stepNextBtn.style.display = "inline-block";
    stepNextBtn.textContent = "Next";
  }

  renderBookingSummary();
};

const goToStep = (stepNumber) => {
  state.step = stepNumber;
  updateStepUI();
};

const renderBookingSummary = () => {
  if (!bookingSummary) return;

  const serviceRows = state.services.length
    ? state.services
        .map((serviceName) => {
          const serviceButton = getServiceByName(serviceName);
          const price = serviceButton ? serviceButton.dataset.price : "";
          const duration = serviceButton ? serviceButton.dataset.duration : "";
          return `<li>${serviceName} - ${duration} - $${price}</li>`;
        })
        .join("")
    : "<li>No services selected yet.</li>";

  const totalPrice = state.services.reduce((sum, serviceName) => {
    const serviceButton = getServiceByName(serviceName);
    return sum + Number(serviceButton ? serviceButton.dataset.price : 0);
  }, 0);

  bookingSummary.innerHTML = `
    <p><strong>Services:</strong></p>
    <ul>${serviceRows}</ul>
    <p><strong>Preferred Barber:</strong> ${state.barber || "Not selected"}</p>
    <p><strong>Date:</strong> ${formatDatePretty(state.date)}</p>
    <p><strong>Time:</strong> ${state.time || "Not selected"}</p>
    <p><strong>Estimated Total:</strong> $${totalPrice || 0}</p>
  `;
};

const renderTimeSlots = () => {
  if (!state.date) {
    timeSlotsContainer.innerHTML = "<p class='slot-note'>Choose a date first.</p>";
    timeSlotHint.textContent = "";
    return;
  }

  const selectedDate = createDateFromInput(state.date);
  const hours = hoursByWeekday[selectedDate.getDay()];

  if (!hours) {
    timeSlotsContainer.innerHTML = "<p class='slot-note'>No time slots available for this day.</p>";
    timeSlotHint.textContent = "";
    return;
  }

  const start = toMinutes(hours.start);
  const end = toMinutes(hours.end);
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  timeSlotsContainer.innerHTML = "";
  let slotCount = 0;

  for (let minutes = start; minutes <= end - SLOT_INTERVAL_MINUTES; minutes += SLOT_INTERVAL_MINUTES) {
    if (isToday(selectedDate) && minutes <= currentMinutes) {
      continue;
    }

    const slotLabel = formatMinutes(minutes);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "time-slot-btn";
    button.textContent = slotLabel;
    button.setAttribute("aria-pressed", String(slotLabel === state.time));

    if (slotLabel === state.time) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      state.time = slotLabel;
      renderTimeSlots();
      renderBookingSummary();
      timeSlotHint.textContent = "";
    });

    timeSlotsContainer.appendChild(button);
    slotCount += 1;
  }

  if (!slotCount) {
    timeSlotsContainer.innerHTML =
      "<p class='slot-note'>No remaining slots today. Please pick another date.</p>";
  }
};

const canAdvanceFromStep = () => {
  if (state.step === 1 && !state.services.length) {
    servicesHint.textContent = "Select at least one service to continue.";
    return false;
  }

  if (state.step === 2 && !state.barber) {
    return false;
  }

  if (state.step === 3) {
    if (!state.date) {
      timeSlotHint.textContent = "Please choose a date.";
      return false;
    }
    if (!state.time) {
      timeSlotHint.textContent = "Please choose a time slot.";
      return false;
    }
  }

  return true;
};

const hydrateServicesFromQuery = () => {
  const params = new URLSearchParams(window.location.search);
  const servicesParam = params.get("services");
  if (!servicesParam) return;

  const decoded = servicesParam
    .split(",")
    .map((service) => service.trim())
    .filter(Boolean);

  decoded.slice(0, MAX_SERVICES).forEach((serviceName) => {
    if (getServiceByName(serviceName) && !state.services.includes(serviceName)) {
      state.services.push(serviceName);
    }
  });
};

const hydrateStepFromQuery = () => {
  const params = new URLSearchParams(window.location.search);
  const stepParam = Number(params.get("step"));

  if (!Number.isInteger(stepParam)) {
    return;
  }

  if (stepParam < 1 || stepParam > 4) {
    return;
  }

  state.step = stepParam;
};

if (year) {
  year.textContent = new Date().getFullYear();
}

if (appointmentDateInput) {
  appointmentDateInput.min = todayIso;
  appointmentDateInput.value = todayIso;
  state.date = todayIso;
  state.visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  appointmentDateInput.addEventListener("change", () => {
    state.date = appointmentDateInput.value;
    state.time = "";
    const selectedDate = createDateFromInput(state.date);
    state.visibleMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    renderCalendar();
    renderTimeSlots();
    renderBookingSummary();
    timeSlotHint.textContent = "";
  });
}

if (calendarPrevBtn) {
  calendarPrevBtn.addEventListener("click", () => {
    if (!state.visibleMonth) return;
    state.visibleMonth = new Date(state.visibleMonth.getFullYear(), state.visibleMonth.getMonth() - 1, 1);
    renderCalendar();
  });
}

if (calendarNextBtn) {
  calendarNextBtn.addEventListener("click", () => {
    if (!state.visibleMonth) return;
    state.visibleMonth = new Date(state.visibleMonth.getFullYear(), state.visibleMonth.getMonth() + 1, 1);
    renderCalendar();
  });
}

serviceButtons.forEach((button) => {
  button.setAttribute("aria-pressed", "false");

  button.addEventListener("click", () => {
    const serviceName = button.dataset.service;
    const isSelected = state.services.includes(serviceName);

    if (isSelected) {
      state.services = state.services.filter((name) => name !== serviceName);
      servicesHint.textContent = "";
    } else if (state.services.length < MAX_SERVICES) {
      state.services.push(serviceName);
      servicesHint.textContent = "";
    } else {
      servicesHint.textContent = "You can select up to 4 services.";
    }

    updateServicesUI();
    renderBookingSummary();
  });
});

barberButtons.forEach((button) => {
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => {
    state.barber = button.dataset.barber;
    updateBarberUI();
    renderBookingSummary();
  });
});

stepItems.forEach((stepItem, index) => {
  const targetStep = index + 1;
  stepItem.setAttribute("role", "button");
  stepItem.setAttribute("tabindex", "0");

  stepItem.addEventListener("click", () => {
    goToStep(targetStep);
  });

  stepItem.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      goToStep(targetStep);
    }
  });
});

if (stepBackBtn) {
  stepBackBtn.addEventListener("click", () => {
    if (state.step > 1) {
      goToStep(state.step - 1);
    }
  });
}

if (stepNextBtn) {
  stepNextBtn.addEventListener("click", () => {
    if (!canAdvanceFromStep()) {
      return;
    }

    goToStep(state.step + 1);
  });
}

if (bookingForm) {
  const phoneInput = bookingForm.querySelector("#clientPhone");

  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      const digitsOnly = phoneInput.value.replace(/\D/g, "").slice(0, 10);

      let formatted = "";
      if (digitsOnly.length > 0) {
        formatted += `(${digitsOnly.slice(0, 3)}`;
      }
      if (digitsOnly.length >= 4) {
        formatted += `) ${digitsOnly.slice(3, 6)}`;
      }
      if (digitsOnly.length >= 7) {
        formatted += `-${digitsOnly.slice(6, 10)}`;
      }

      phoneInput.value = formatted;
    });
  }

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameInput = bookingForm.querySelector("#clientName");
    const phoneField = bookingForm.querySelector("#clientPhone");
    const clientName = nameInput?.value.trim() || "";
    const clientPhone = phoneField?.value.trim() || "";
    const phoneDigits = clientPhone.replace(/\D/g, "");

    if (nameInput) {
      nameInput.removeAttribute("aria-invalid");
    }
    if (phoneField) {
      phoneField.removeAttribute("aria-invalid");
    }

    if (!clientName || !clientPhone) {
      bookingStatus.textContent = "Error: Name and phone number are required before confirming.";
      bookingStatus.classList.add("error");

      if (!clientName && nameInput) {
        nameInput.setAttribute("aria-invalid", "true");
      }
      if (!clientPhone && phoneField) {
        phoneField.setAttribute("aria-invalid", "true");
      }

      if (!clientName && nameInput) {
        nameInput.focus();
      } else if (!clientPhone && phoneField) {
        phoneField.focus();
      }

      return;
    }

    if (phoneDigits.length !== 10) {
      bookingStatus.textContent = "Error: Please enter a full 10-digit phone number.";
      bookingStatus.classList.add("error");

      if (phoneField) {
        phoneField.setAttribute("aria-invalid", "true");
        phoneField.focus();
      }

      return;
    }

    bookingStatus.classList.remove("error");
    bookingStatus.textContent = `Booking received for ${clientName} on ${formatDatePretty(state.date)} at ${state.time}.`;
  });
}

hydrateServicesFromQuery();
hydrateStepFromQuery();
updateServicesUI();
state.barber = "No Preference";
updateBarberUI();
renderCalendar();
renderTimeSlots();
updateStepUI();
