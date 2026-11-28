const BASE_URL = "https://api.frankfurter.dev/v2";

const convertBtn = document.getElementById("convert-btn");
const amountInput = document.getElementById("amount");
const resultDiv = document.getElementById("result");

const baseSearch = document.getElementById("base-currency-search");
const quoteSearch = document.getElementById("quote-currency-search");

const baseList = document.getElementById("base-currency-list");
const quoteList = document.getElementById("quote-currency-list");

let currencies = [];
let baseCurrency = "USD";
let quoteCurrency = "IDR";

// Fetch currency list
async function getCurrencyList() {
  const response = await fetch(`${BASE_URL}/currencies`);

  if (!response.ok) {
    throw new Error("Failed to fetch currencies");
  }

  return await response.json();
}

// Fetch exchange rate and convert amount
async function convertCurrency(base, quote, amount) {
  const response = await fetch(`${BASE_URL}/rate/${base}/${quote}`);

  if (!response.ok) {
    throw new Error("Failed to fetch exchange rate");
  }

  const data = await response.json();

  return amount * data.rate;
}

// Setup searchable dropdown
function setupCurrencyDropdown(input, list, selectedCurrency) {
  let selected = selectedCurrency;

  // Display selected currency
  function updateInput() {
    const currency = currencies.find((item) => item.iso_code === selected);

    if (currency) {
      input.value = `${currency.iso_code} - ${currency.name}`;
    }
  }

  // Render currency list
  function renderCurrencies(search = "") {
    list.innerHTML = "";

    const filteredCurrencies = currencies.filter((currency) => {
      const searchValue = search.toLowerCase();

      return (
        currency.iso_code.toLowerCase().includes(searchValue) ||
        currency.name.toLowerCase().includes(searchValue)
      );
    });

    if (filteredCurrencies.length === 0) {
      list.innerHTML = `<div class="no-results">Currency not found</div>`;
      return;
    }

    filteredCurrencies.forEach((currency) => {
      const option = document.createElement("div");

      option.className = "currency-option";
      option.innerHTML = `
        <strong>${currency.iso_code}</strong>
        <span>${currency.name}</span>
      `;

      option.addEventListener("click", () => {
        selected = currency.iso_code;
        updateInput();
        list.classList.remove("active");
      });

      list.appendChild(option);
    });
  }

  // Open dropdown when input is clicked
  input.addEventListener("focus", () => {
    renderCurrencies();
    list.classList.add("active");
  });

  // Search currency
  input.addEventListener("input", () => {
    renderCurrencies(input.value);
    list.classList.add("active");
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", (event) => {
    if (!input.parentElement.contains(event.target)) {
      list.classList.remove("active");
      updateInput();
    }
  });

  updateInput();

  // Get selected currency
  return () => selected;
}

// Initialize dropdowns
function initializeDropdowns() {
  const getBaseCurrency = setupCurrencyDropdown(
    baseSearch,
    baseList,
    baseCurrency,
  );

  const getQuoteCurrency = setupCurrencyDropdown(
    quoteSearch,
    quoteList,
    quoteCurrency,
  );

  return {
    getBaseCurrency,
    getQuoteCurrency,
  };
}

// Initialize app
async function initializeApp() {
  try {
    currencies = await getCurrencyList();

    const dropdowns = initializeDropdowns();

    convertBtn.addEventListener("click", async () => {
      const base = dropdowns.getBaseCurrency();
      const quote = dropdowns.getQuoteCurrency();
      const amount = Number(amountInput.value);

      if (!amount || amount <= 0) {
        resultDiv.textContent = "Please enter a valid amount.";
        resultDiv.classList.add("active");
        return;
      }

      try {
        convertBtn.disabled = true;
        convertBtn.textContent = "Converting...";

        const result = await convertCurrency(base, quote, amount);

        resultDiv.textContent = `${amount} ${base} = ${result.toLocaleString(
          "en-US",
          {
            maximumFractionDigits: 4,
          },
        )} ${quote}`;

        resultDiv.classList.add("active");
      } catch (error) {
        resultDiv.textContent = "Failed to convert currency.";
        resultDiv.classList.add("active");
        console.error(error);
      } finally {
        convertBtn.disabled = false;
        convertBtn.textContent = "Convert Currency";
      }
    });
  } catch (error) {
    resultDiv.textContent = "Failed to load currency list.";
    resultDiv.classList.add("active");
    console.error(error);
  }
}

initializeApp();
