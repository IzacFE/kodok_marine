class Navbar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }); // Create Shadow DOM
  }

  async connectedCallback() {
    // Load HTML and CSS
    const [htmlResponse, cssResponse] = await Promise.all([
      fetch("components/shared/navbar/navbar.component.html"),
      fetch("components/shared/navbar/navbar.component.css"),
    ]);

    const html = await htmlResponse.text();
    const css = await cssResponse.text();

    // Inject HTML and CSS into the shadow root
    this.shadowRoot.innerHTML = `
      <style>${css}</style>
      ${html}
    `;

    // Now safely access elements inside the Shadow DOM
    const menuButton = this.shadowRoot.querySelector("#menu-button");
    const menu = this.shadowRoot.querySelector("#menu");

    menuButton?.addEventListener("click", () => {
      menu?.classList.toggle("hidden");
    });
  }
}

customElements.define("wc-navbar", Navbar);
