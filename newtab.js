const root = document.documentElement;
const controls = {
  "search-w": ["--hn-search-w", "px"],
  "search-h": ["--hn-search-h", "px"],
  "search-top": ["--hn-search-top", "vh"],
  "clock-gap": ["--hn-clock-gap", "px"],
  "clock-size": ["--hn-clock-size", "px"],
  "bar-blur": ["--hn-bar-blur", "px"],
};

const apply = (input, cssVar, unit) => {
  root.style.setProperty(cssVar, `${input.value}${unit}`);
  input.parentElement.querySelector("output").textContent = `${input.value}${unit}`;
};

const textWhite = document.getElementById("text-white");
const applyTextColor = () => {
  root.style.setProperty("--hn-bar-text", textWhite.checked ? "white" : "black");
};

const clock = document.getElementById("clock");
const clockUtc = document.getElementById("clock-utc");
const localUtc = -new Date().getTimezoneOffset() / 60;

const tick = () => {
  const date = new Date(Date.now() + clockUtc.value * 3600000);
  const hours = date.getUTCHours();
  clock.firstElementChild.textContent = `${String(hours % 12 || 12).padStart(2, "0")}:${String(date.getUTCMinutes()).padStart(2, "0")}`;
  clock.lastElementChild.textContent = hours < 12 ? "AM" : "PM";
};

const applyClockUtc = () => {
  const offset = Number(clockUtc.value);
  const minutes = Math.abs(offset) * 60;
  const fraction = minutes % 60 ? `:${String(minutes % 60).padStart(2, "0")}` : "";
  clockUtc.parentElement.querySelector("output").textContent = `UTC${offset < 0 ? "-" : "+"}${Math.floor(minutes / 60)}${fraction}`;
  tick();
};

document.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
  browser.search.search({ query: event.target.q.value, disposition: "CURRENT_TAB" });
});

browser.storage.local.get().then((saved) => {
  for (const [id, [cssVar, unit]] of Object.entries(controls)) {
    const input = document.getElementById(id);
    if (saved[id]) input.value = saved[id];
    apply(input, cssVar, unit);
    input.addEventListener("input", () => {
      apply(input, cssVar, unit);
      browser.storage.local.set({ [id]: input.value });
    });
  }
  textWhite.checked = saved["text-white"] ?? true;
  applyTextColor();
  clockUtc.value = saved["clock-utc"] ?? localUtc;
  applyClockUtc();
  setInterval(tick, 1000);
});

clockUtc.addEventListener("input", () => {
  applyClockUtc();
  browser.storage.local.set({ "clock-utc": clockUtc.value });
});

textWhite.addEventListener("change", () => {
  applyTextColor();
  browser.storage.local.set({ "text-white": textWhite.checked });
});

document.getElementById("reset").addEventListener("click", () => {
  browser.storage.local.clear();
  for (const [id, [cssVar, unit]] of Object.entries(controls)) {
    const input = document.getElementById(id);
    input.value = input.defaultValue;
    apply(input, cssVar, unit);
  }
  textWhite.checked = true;
  applyTextColor();
  clockUtc.value = localUtc;
  applyClockUtc();
});
