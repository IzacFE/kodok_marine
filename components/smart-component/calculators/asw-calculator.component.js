class ASWCalculator extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>
        .floating-btn { position: fixed; bottom: 20px; right: 20px; background: yellow; border-radius: 50%; width: 60px; height: 60px; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 4px 8px rgba(0,0,0,0.2); font-size: 24px; }
        .calculator { position: fixed; bottom: 100px; right: 20px; background: white; border: 1px solid #ccc; border-radius: 12px; padding: 16px; box-shadow: 0 4px 16px rgba(0,0,0,0.3); display: none; max-width: 320px; font-family: sans-serif; }
        .calculator h3 { margin-top: 0; font-size: 18px; }
        .calculator label { display: block; margin: 8px 0 4px; }
        .calculator input, .calculator select { width: 100%; padding: 6px; border: 1px solid #aaa; border-radius: 6px; }
        .calculator button { margin-top: 12px; padding: 8px; border: none; border-radius: 6px; cursor: pointer; }
        .apply-btn { background: #4CAF50; color: white; }
        .remember-btn { background: #2196F3; color: white; margin-left: 4px; }
        .hint { font-size: 12px; color: #555; }
      </style>
      <div class="floating-btn" title="ASW Calculator">⚡</div>
      <div class="calculator">
        <h3>ASW Calculator</h3>
        <label>Volume (L):</label>
        <input type="number" id="volume" placeholder="e.g., 10" min="0" step="0.1" value="10">

        <label>Current Salinity (SG 1000–1035):</label>
        <input type="number" id="currentSG" placeholder="e.g., 1000 for RODI" min="1000" max="1035" step="1" value="1000">
        <div class="hint">Use <b>1000</b> for fresh RODI (new mix).</div>

        <label>Target Salinity (SG 1000–1035):</label>
        <input type="number" id="targetSG" placeholder="e.g., 1025" min="1000" max="1035" step="1" value="1025">

        <label>Brand Factor (g/L @ SG 1025):</label>
        <input type="number" id="brandFactor" min="10" max="60" step="0.1" value="35">

        <label>Result Unit:</label>
        <select id="unit">
          <option value="g">Grams (g)</option>
          <option value="kg">Kilograms (kg)</option>
          <option value="lb">Pounds (lb)</option>
          <option value="oz">Ounces (oz)</option>
        </select>

        <button class="apply-btn">Apply</button>
        <button class="remember-btn">Remember</button>
        <div id="result"></div>
      </div>
    `;
  }

  connectedCallback() {
    const btn = this.shadowRoot.querySelector(".floating-btn");
    const calc = this.shadowRoot.querySelector(".calculator");
    const applyBtn = this.shadowRoot.querySelector(".apply-btn");
    const rememberBtn = this.shadowRoot.querySelector(".remember-btn");
    const unitSelect = this.shadowRoot.querySelector("#unit");
    const resultBox = this.shadowRoot.querySelector("#result");

    // Toggle calculator visibility
    btn.addEventListener("click", () => {
      calc.style.display =
        calc.style.display === "none" || !calc.style.display ? "block" : "none";
    });

    // Load remembered values
    const saved = JSON.parse(localStorage.getItem("aswCalc"));
    if (saved) {
      if (saved.volume)
        this.shadowRoot.querySelector("#volume").value = saved.volume;
      if (saved.currentSG)
        this.shadowRoot.querySelector("#currentSG").value = saved.currentSG;
      if (saved.targetSG)
        this.shadowRoot.querySelector("#targetSG").value = saved.targetSG;
      if (saved.brandFactor)
        this.shadowRoot.querySelector("#brandFactor").value = saved.brandFactor;
      if (saved.unit) unitSelect.value = saved.unit;
    }

    const clampSG = (v) => {
      v = Math.round(Number(v) || 1000);
      if (v < 1000) v = 1000;
      if (v > 1035) v = 1035; // safety bounds
      return v;
    };

    // Convert grams to selected unit
    const toUnit = (grams, unit) => {
      switch (unit) {
        case "kg":
          return [grams / 1000, "kg"];
        case "lb":
          return [grams * 0.00220462, "lb"];
        case "oz":
          return [grams * 0.035274, "oz"];
        default:
          return [grams, "g"];
      }
    };

    let lastGrams = 0;

    // Core calculation (brand-calibrated):
    // ratio(sg) = (sg - 1000) / 25 so that sg=1025 → ratio=1 (i.e., brandFactor grams per liter)
    // grams_needed = volume_L * brandFactor * max(0, ratio(target) - ratio(current))
    const calcGrams = () => {
      const volume = Number(
        this.shadowRoot.querySelector("#volume").value || 0
      );
      let currentSG = clampSG(
        this.shadowRoot.querySelector("#currentSG").value
      );
      let targetSG = clampSG(this.shadowRoot.querySelector("#targetSG").value);
      const brandFactor = Number(
        this.shadowRoot.querySelector("#brandFactor").value || 35
      );

      if (!volume || volume <= 0) {
        resultBox.textContent = "⚠️ Enter volume in liters.";
        return 0;
      }

      const ratio = (sg) => Math.max(0, (sg - 1000) / 25);
      const delta = Math.max(0, ratio(targetSG) - ratio(currentSG));
      const grams = volume * brandFactor * delta;
      return grams;
    };

    const render = () => {
      const grams = calcGrams();
      lastGrams = grams;
      const [val, u] = toUnit(grams, unitSelect.value);
      resultBox.innerHTML =
        grams > 0
          ? `You need to add <b>${val.toFixed(2)} ${u}</b> of salt mix.`
          : `No additional salt needed.`;
    };

    applyBtn.addEventListener("click", render);
    unitSelect.addEventListener("change", () => {
      if (lastGrams >= 0) {
        const [val, u] = toUnit(lastGrams, unitSelect.value);
        resultBox.innerHTML =
          lastGrams > 0
            ? `You need to add <b>${val.toFixed(2)} ${u}</b> of salt mix.`
            : `No additional salt needed.`;
      }
    });

    rememberBtn.addEventListener("click", () => {
      const data = {
        volume: this.shadowRoot.querySelector("#volume").value,
        currentSG: this.shadowRoot.querySelector("#currentSG").value,
        targetSG: this.shadowRoot.querySelector("#targetSG").value,
        brandFactor: this.shadowRoot.querySelector("#brandFactor").value,
        unit: unitSelect.value,
      };
      localStorage.setItem("aswCalc", JSON.stringify(data));
      resultBox.textContent = "✅ Values remembered!";
    });
  }
}

customElements.define("asw-calculator", ASWCalculator);
