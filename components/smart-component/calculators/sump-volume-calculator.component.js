// tank-sump-calculator.js
class TankSumpCalculator extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          max-width: 600px;
          margin: 20px auto;
          font-family: Arial, sans-serif;
        }
        .card {
          border: 1px solid #ddd;
          border-radius: 10px;
          padding: 20px;
          background: #fff;
          box-shadow: 0 2px 6px rgba(0,0,0,0.1);
        }
        h2 {
          margin-top: 0;
          font-size: 1.3rem;
          color: #333;
        }
        .chamber {
          border: 1px solid #ccc;
          padding: 10px;
          margin-bottom: 15px;
          border-radius: 8px;
          background: #f9f9f9;
        }
        label {
          display: block;
          margin: 6px 0 2px;
          font-size: 0.9rem;
        }
        input, select {
          width: calc(100% - 10px);
          padding: 6px;
          margin-bottom: 8px;
          font-size: 0.9rem;
        }
        button {
          margin-top: 8px;
          padding: 6px 12px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
        }
        .add-btn {
          background: #28a745;
          color: #fff;
        }
        .remove-btn {
          background: #dc3545;
          color: #fff;
        }
        .results {
          margin-top: 15px;
          padding: 10px;
          background: #eef6ff;
          border-radius: 6px;
          font-size: 0.9rem;
        }
      </style>
      <div class="card">
        <h2>Sump Volume Calculator</h2>
        <div id="chambers"></div>
        <button class="add-btn">+ Add Chamber</button>
        <div class="results" id="results">No chambers yet.</div>
      </div>
    `;

    this.chambersContainer = this.shadowRoot.querySelector("#chambers");
    this.resultsEl = this.shadowRoot.querySelector("#results");
    this.shadowRoot
      .querySelector(".add-btn")
      .addEventListener("click", () => this.addChamber());
  }

  addChamber() {
    const chamber = document.createElement("div");
    chamber.classList.add("chamber");

    chamber.innerHTML = `
      <label>Chamber Name (optional):</label>
      <input type="text" class="chamberName" placeholder="e.g. Refugium" />

      <label>Length:</label>
      <input type="number" class="length" min="0" step="any" />
      <select class="unitL">
        <option value="cm">cm</option>
        <option value="m">m</option>
        <option value="inch">inch</option>
      </select>

      <label>Width:</label>
      <input type="number" class="width" min="0" step="any" />
      <select class="unitW">
        <option value="cm">cm</option>
        <option value="m">m</option>
        <option value="inch">inch</option>
      </select>

      <label>Height:</label>
      <input type="number" class="height" min="0" step="any" />
      <select class="unitH">
        <option value="cm">cm</option>
        <option value="m">m</option>
        <option value="inch">inch</option>
      </select>

      <button class="remove-btn">Remove</button>
    `;

    chamber.querySelectorAll("input, select").forEach((el) => {
      el.addEventListener("input", () => this.calculate());
    });
    chamber.querySelector(".remove-btn").addEventListener("click", () => {
      chamber.remove();
      this.calculate();
    });

    this.chambersContainer.appendChild(chamber);
  }

  convertToMeters(value, unit) {
    switch (unit) {
      case "cm":
        return value / 100;
      case "m":
        return value;
      case "inch":
        return value * 0.0254;
      default:
        return 0;
    }
  }

  calculate() {
    let totalM3 = 0;
    const chambers = this.chambersContainer.querySelectorAll(".chamber");
    let output = "";

    chambers.forEach((c, i) => {
      const name =
        c.querySelector(".chamberName").value.trim() || `Chamber ${i + 1}`;

      const l = parseFloat(c.querySelector(".length").value) || 0;
      const w = parseFloat(c.querySelector(".width").value) || 0;
      const h = parseFloat(c.querySelector(".height").value) || 0;

      const unitL = c.querySelector(".unitL").value;
      const unitW = c.querySelector(".unitW").value;
      const unitH = c.querySelector(".unitH").value;

      const lM = this.convertToMeters(l, unitL);
      const wM = this.convertToMeters(w, unitW);
      const hM = this.convertToMeters(h, unitH);

      const volM3 = lM * wM * hM;
      totalM3 += volM3;

      const volL = volM3 * 1000;
      const volUSG = volL * 0.264172;
      const volUKG = volL * 0.219969;

      output += `<b>${name}:</b> ${volL.toFixed(2)} L | ${volUSG.toFixed(
        2
      )} US gal | ${volUKG.toFixed(2)} UK gal<br>`;
    });

    if (chambers.length === 0) {
      this.resultsEl.innerHTML = "No chambers yet.";
      return;
    }

    const totalL = totalM3 * 1000;
    const totalUSG = totalL * 0.264172;
    const totalUKG = totalL * 0.219969;

    this.resultsEl.innerHTML = `
      ${output}
      <hr>
      <b>Total Volume:</b> ${totalL.toFixed(2)} L | ${totalUSG.toFixed(
      2
    )} US gal | ${totalUKG.toFixed(2)} UK gal | ${totalM3.toFixed(3)} m³
    `;
  }
}

customElements.define("sump-volume-calculator", TankSumpCalculator);
