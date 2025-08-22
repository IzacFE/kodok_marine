class Footer extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }); // Create Shadow DOM
  }

  async connectedCallback() {
    // Load HTML and CSS
    const [htmlResponse, cssResponse] = await Promise.all([
      fetch("components/shared/footer/footer.component.html"),
      fetch("components/shared/footer/footer.component.css"),
    ]);

    const html = await htmlResponse.text();
    const css = await cssResponse.text();

    // Inject HTML and CSS into the shadow root
    this.shadowRoot.innerHTML = `
      <style>${css}</style>
      ${html}
    `;
  }
}

customElements.define("wc-footer", Footer);
