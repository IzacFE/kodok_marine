class TankVolumeCalculator extends HTMLElement {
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
        .calc-section select {
          width: 100%;
          margin-top: 5px;
          padding: 6px;
          box-sizing: border-box;
        }
      </style>

      <section class="calc-section">
        <h2>Tank Volume Calculator</h2>
        
        <label>Tank Type: 
          <select id="type">
            <option value="rectangle">Rectangle</option>
            <option value="cube">Cube</option>
            <option value="cylinder">Cylinder</option>
          </select>
        </label>
        
        <div id="dims"></div>
        
        <p id="volumeResults"></p>
      </section>
    `;
    this.shadowRoot
      .querySelector("#type")
      .addEventListener("change", () => this.renderDims());
    this.renderDims();
  }

  renderDims() {
    const type = this.shadowRoot.querySelector("#type").value;
    const dims = this.shadowRoot.querySelector("#dims");
    if (type === "rectangle") {
      dims.innerHTML = `
        <label>Length: <input type="number" id="length" value="100"> cm</label>
        <label>Width: <input type="number" id="width" value="50"> cm</label>
        <label>Height: <input type="number" id="height" value="50"> cm</label>
      `;
    } else if (type === "cube") {
      dims.innerHTML = `<label>Side: <input type="number" id="side" value="50"> cm</label>`;
    } else {
      dims.innerHTML = `
        <label>Radius: <input type="number" id="radius" value="30"> cm</label>
        <label>Height: <input type="number" id="height" value="60"> cm</label>
      `;
    }
    dims
      .querySelectorAll("input")
      .forEach((inp) => inp.addEventListener("input", () => this.calculate()));
    this.calculate();
  }

  calculate() {
    const type = this.shadowRoot.querySelector("#type").value;
    let liters = 0;

    if (type === "rectangle") {
      const L = parseFloat(this.shadowRoot.querySelector("#length").value) || 0;
      const W = parseFloat(this.shadowRoot.querySelector("#width").value) || 0;
      const H = parseFloat(this.shadowRoot.querySelector("#height").value) || 0;
      liters = (L * W * H) / 1000;
    } else if (type === "cube") {
      const S = parseFloat(this.shadowRoot.querySelector("#side").value) || 0;
      liters = S ** 3 / 1000;
    } else {
      const R = parseFloat(this.shadowRoot.querySelector("#radius").value) || 0;
      const H = parseFloat(this.shadowRoot.querySelector("#height").value) || 0;
      liters = (Math.PI * R * R * H) / 1000;
    }

    const usGal = liters * 0.264172;
    const ukGal = liters * 0.219969;
    const m3 = liters / 1000;

    this.shadowRoot.querySelector("#volumeResults").innerHTML = `
      <b>Volume results:</b><br>
      ${liters.toFixed(2)} L<br>
      ${usGal.toFixed(2)} US gal<br>
      ${ukGal.toFixed(2)} UK gal<br>
      ${m3.toFixed(3)} m³
    `;
  }
}
customElements.define("tank-volume-calculator", TankVolumeCalculator);
