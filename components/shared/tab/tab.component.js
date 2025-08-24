// wc-tab.js
class WcTab extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: Arial, sans-serif;
        }
        .tabs {
          display: flex;
          border-bottom: 2px solid #ddd;
          margin-bottom: 1rem;
        }
        .tab {
          padding: 10px 20px;
          cursor: pointer;
          border: none;
          background: none;
          font-size: 1rem;
          transition: background 0.2s, color 0.2s;
        }
        .tab.active {
          border-bottom: 3px solid #007bff;
          font-weight: bold;
          color: #007bff;
        }
        .tab:hover {
          background: #f4f4f4;
        }
        .content ::slotted(tab-item) {
          display: none;
        }
        .content ::slotted(tab-item[active]) {
          display: block;
        }
      </style>
      <div class="tabs"></div>
      <div class="content">
        <slot></slot>
      </div>
    `;

    this.tabsContainer = this.shadowRoot.querySelector(".tabs");

    // Re-render tabs whenever children change
    this.shadowRoot
      .querySelector("slot")
      .addEventListener("slotchange", () => this.renderTabs());
  }

  connectedCallback() {
    this.renderTabs();
  }

  renderTabs() {
    const panels = Array.from(this.querySelectorAll("tab-item"));
    this.tabsContainer.innerHTML = "";

    panels.forEach((panel, index) => {
      const title = panel.getAttribute("title") || `Tab ${index + 1}`;
      const button = document.createElement("button");
      button.textContent = title;
      button.classList.add("tab");

      button.addEventListener("click", () => this.activateTab(index));

      this.tabsContainer.appendChild(button);
    });

    // Check if any tab has "active"
    const activeIndex = panels.findIndex((p) => p.hasAttribute("active"));
    if (activeIndex >= 0) {
      this.activateTab(activeIndex);
    } else if (panels.length > 0) {
      this.activateTab(0); // fallback to first
    }
  }

  activateTab(index) {
    const panels = Array.from(this.querySelectorAll("tab-item"));
    const tabs = this.shadowRoot.querySelectorAll(".tab");

    panels.forEach((p, i) => {
      if (i === index) {
        p.setAttribute("active", "");
        tabs[i].classList.add("active");
      } else {
        p.removeAttribute("active");
        tabs[i].classList.remove("active");
      }
    });
  }
}

class TabItem extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<slot></slot>`;
  }
}

customElements.define("wc-tab", WcTab);
customElements.define("tab-item", TabItem);
