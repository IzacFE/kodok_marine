class TemplateComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.shadowRoot.innerHTML = `
      <style>
        .template {
          margin: 85px auto;
          max-width: 1000px;
          
          .template__ctn{
            padding: 10px 15px;
          }
        }
      </style>
      <div class="template">
        <div class="template__ctn">
          <slot></slot>
        </div>
      </div>
    `;
  }
}

customElements.define("wc-template", TemplateComponent);
