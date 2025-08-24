class AswCalculator extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.shadowRoot.innerHTML = `
      <style>
        .calc-section {
          max-width: 400px;
          margin: 20px auto;
          padding: 20px;
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.15);
          background: #fff;
          font-family: Arial, sans-serif;
        }
        .calc-section h2 {
          font-size: 1.2rem;
          margin-bottom: 15px;
        }
        .calc-section label {
          display: block;
          margin-bottom: 10px;
        }
        .calc-section input, 
        .calc-section select, 
        .calc-section button {
          width: 100%;
          margin-top: 5px;
          padding: 6px;
          box-sizing: border-box;
        }
        .calc-section button {
          margin-top: 10px;
          border: none;
          border-radius: 6px;
          background: #0077cc;
          color: white;
          cursor: pointer;
          transition: background 0.3s;
        }
        .calc-section button:hover {
          background: #005fa3;
        }
      </style>

      <section class="calc-section">
        <h2>ASW Calculator</h2>
        
        <label>Brand:
          <select id="brand">
            <option value="custom">Custom</option>
            <option value="blueTreasure">Blue Treasure</option>
            <option value="redSeaSalt">Red Sea Salt</option>
            <option value="redSeaCoralPro">Red Sea Coral Pro</option>
            <option value="aquaforest">Aquaforest Reef Salt</option>
          </select>
        </label>

        <label>Volume (L): 
          <input type="number" id="volume" value="10">
        </label>
        
        <label>Current Salinity (SG 1000–1035): 
          <input type="number" id="current" value="1000">
          <small>Use 1000 for fresh RODI (new mix).</small>
        </label>
        
        <label>Target Salinity (SG 1000–1035): 
          <input type="number" id="target" value="1025">
        </label>
        
        <label>Brand Factor (g/L @ SG 1025): 
          <input type="number" id="factor" value="35">
        </label>
        
        <label>Result Unit: 
          <select id="unit">
            <option value="g">Grams (g)</option>
            <option value="kg">Kilograms (kg)</option>
            <option value="lb">Pounds (lb)</option>
            <option value="oz">Ounces (oz)</option>
          </select>
        </label>
        
        <button id="apply">Apply</button>
        
        <p id="result"></p>
      </section>
    `;

    // Event listeners
    this.shadowRoot.querySelector("#brand").addEventListener("change", () => {
      this.updateFactor();
      this.save();
    });
    this.shadowRoot
      .querySelector("#apply")
      .addEventListener("click", () => this.calculate());

    // Auto-save on input change
    this.shadowRoot.querySelectorAll("input, select").forEach((el) => {
      el.addEventListener("input", () => this.save());
      el.addEventListener("change", () => this.save());
    });

    this.load();
  }

  updateFactor() {
    const brand = this.shadowRoot.querySelector("#brand").value;
    const factorInput = this.shadowRoot.querySelector("#factor");
    let factor = 35;

    switch (brand) {
      case "blueTreasure":
        factor = (6700 / 190).toFixed(2);
        break;
      case "redSeaSalt":
        factor = (7000 / 210).toFixed(2);
        break;
      case "redSeaCoralPro":
        factor = (7000 / 210).toFixed(2);
        break;
      case "aquaforest":
        factor = (390 / 10).toFixed(2);
        break;
    }

    factorInput.value = factor;

    // Lock or unlock factor field
    factorInput.disabled = brand !== "custom";
  }

  calculate() {
    const V = parseFloat(this.shadowRoot.querySelector("#volume").value);
    const SGc = parseFloat(this.shadowRoot.querySelector("#current").value);
    const SGt = parseFloat(this.shadowRoot.querySelector("#target").value);
    const factor = parseFloat(this.shadowRoot.querySelector("#factor").value);
    const unit = this.shadowRoot.querySelector("#unit").value;

    let grams = ((V * (SGt - SGc)) / (1025 - 1000)) * factor;
    if (grams < 0) grams = 0;

    let converted = grams,
      suffix = "g";
    if (unit === "kg") {
      converted = grams / 1000;
      suffix = "kg";
    }
    if (unit === "lb") {
      converted = grams / 453.592;
      suffix = "lb";
    }
    if (unit === "oz") {
      converted = grams / 28.3495;
      suffix = "oz";
    }

    this.shadowRoot.querySelector(
      "#result"
    ).innerHTML = `You need to add <b>${converted.toFixed(
      2
    )} ${suffix}</b> of salt mix.`;
  }

  save() {
    const values = {
      brand: this.shadowRoot.querySelector("#brand").value,
      volume: this.shadowRoot.querySelector("#volume").value,
      current: this.shadowRoot.querySelector("#current").value,
      target: this.shadowRoot.querySelector("#target").value,
      factor: this.shadowRoot.querySelector("#factor").value,
      unit: this.shadowRoot.querySelector("#unit").value,
    };
    localStorage.setItem("aswCalc", JSON.stringify(values));
  }

  load() {
    const saved = JSON.parse(localStorage.getItem("aswCalc") || "{}");
    if (saved.brand)
      this.shadowRoot.querySelector("#brand").value = saved.brand;
    if (saved.volume)
      this.shadowRoot.querySelector("#volume").value = saved.volume;
    if (saved.current)
      this.shadowRoot.querySelector("#current").value = saved.current;
    if (saved.target)
      this.shadowRoot.querySelector("#target").value = saved.target;
    if (saved.factor)
      this.shadowRoot.querySelector("#factor").value = saved.factor;
    if (saved.unit) this.shadowRoot.querySelector("#unit").value = saved.unit;

    this.updateFactor();
  }
}
customElements.define("asw-calculator", AswCalculator);
