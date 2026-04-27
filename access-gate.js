(function () {
  const script = document.currentScript;
  const mode = script?.dataset.accessMode || "entry";
  const storageKey = "hlti_inner_test_access";
  const accessGateEnabled = false;
  const accessCodes = [
    "HLTI-A7K3Q9",
    "HLTI-M2V8C4",
    "HLTI-R5X6P2",
    "HLTI-Y9D4L7",
    "HLTI-N6T8S3",
    "HLTI-C3Q7W5",
    "HLTI-E4Z9H6",
    "HLTI-J8B3F7",
    "HLTI-P2L6N9",
    "HLTI-S5G4K8"
  ];
  let pendingHref = "";

  if (!accessGateEnabled) return;

  const normalizeCode = value => (value || "").trim().toUpperCase().replace(/\s+/g, "");
  const hasAccess = () => sessionStorage.getItem(storageKey) === "granted";

  const style = document.createElement("style");
  style.textContent = `
    html.access-gate-locked body > :not(.hlti-access-gate) {
      display: none !important;
    }
    .hlti-access-gate {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 22px;
      background: rgba(237,234,230,0.96);
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
    }
    .hlti-access-gate.is-open {
      display: flex;
    }
    .hlti-access-card {
      width: min(100%, 420px);
      padding: 28px;
      border-radius: 12px;
      background: #fff;
      box-shadow: 0 10px 32px rgba(45,55,72,0.16);
      color: #2d3748;
    }
    .hlti-access-card h2 {
      margin: 0 0 10px;
      font-size: 20px;
      font-weight: 600;
      letter-spacing: 1px;
    }
    .hlti-access-card p {
      margin: 0 0 18px;
      font-size: 14px;
      line-height: 1.7;
      color: #718096;
    }
    .hlti-access-input {
      width: 100%;
      padding: 14px 15px;
      border: 1.5px solid #d8d4ce;
      border-radius: 8px;
      outline: none;
      font-size: 16px;
      letter-spacing: 2px;
      color: #2d3748;
      text-transform: uppercase;
    }
    .hlti-access-input:focus {
      border-color: #6b7b8d;
      box-shadow: 0 0 0 3px rgba(107,123,141,0.14);
    }
    .hlti-access-error {
      min-height: 18px;
      margin: 8px 0 14px;
      font-size: 12px;
      color: #c53030;
    }
    .hlti-access-actions {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 10px;
      align-items: center;
    }
    .hlti-access-submit,
    .hlti-access-cancel {
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s ease;
    }
    .hlti-access-submit {
      padding: 13px 16px;
      background: #2d3748;
      color: #fff;
      font-weight: 600;
      letter-spacing: 1px;
    }
    .hlti-access-cancel {
      padding: 13px 4px;
      background: transparent;
      color: #718096;
    }
    .hlti-access-submit:hover {
      background: #4a5568;
    }
    .hlti-access-cancel:hover {
      color: #2d3748;
    }
  `;
  document.head.appendChild(style);

  if (mode === "protect" && !hasAccess()) {
    document.documentElement.classList.add("access-gate-locked");
  }

  function onReady(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function ensureGate() {
    let gate = document.getElementById("hltiAccessGate");
    if (gate) return gate;

    gate = document.createElement("div");
    gate.id = "hltiAccessGate";
    gate.className = "hlti-access-gate";
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.setAttribute("aria-labelledby", "hltiAccessTitle");
    gate.innerHTML = `
      <div class="hlti-access-card">
        <h2 id="hltiAccessTitle">内测访问验证</h2>
        <p>请输入我提供给你的内测验证码后进入测试。内测内容请勿转发链接或验证码。</p>
        <input class="hlti-access-input" id="hltiAccessInput" type="text" inputmode="text" autocomplete="off" placeholder="输入验证码">
        <div class="hlti-access-error" id="hltiAccessError" aria-live="polite"></div>
        <div class="hlti-access-actions">
          <button class="hlti-access-submit" id="hltiAccessSubmit" type="button">进入测试</button>
          <button class="hlti-access-cancel" id="hltiAccessCancel" type="button">${mode === "protect" ? "返回首页" : "取消"}</button>
        </div>
      </div>
    `;
    document.body.appendChild(gate);

    const input = gate.querySelector("#hltiAccessInput");
    const error = gate.querySelector("#hltiAccessError");
    const submit = gate.querySelector("#hltiAccessSubmit");
    const cancel = gate.querySelector("#hltiAccessCancel");

    function validate() {
      const code = normalizeCode(input.value);
      if (!accessCodes.includes(code)) {
        error.textContent = "验证码不正确，请确认后再试。";
        input.focus();
        return;
      }

      sessionStorage.setItem(storageKey, "granted");
      document.documentElement.classList.remove("access-gate-locked");
      closeGate();

      if (pendingHref) {
        window.location.href = pendingHref;
      }
    }

    submit.addEventListener("click", validate);
    input.addEventListener("keydown", event => {
      if (event.key === "Enter") validate();
    });
    input.addEventListener("input", () => {
      error.textContent = "";
    });
    cancel.addEventListener("click", () => {
      if (mode === "protect") {
        window.location.href = "index.html";
      } else {
        closeGate();
      }
    });

    return gate;
  }

  function openGate(href) {
    pendingHref = href || "";
    const gate = ensureGate();
    gate.classList.add("is-open");
    const input = gate.querySelector("#hltiAccessInput");
    input.value = "";
    gate.querySelector("#hltiAccessError").textContent = "";
    setTimeout(() => input.focus(), 0);
  }

  function closeGate() {
    const gate = document.getElementById("hltiAccessGate");
    if (gate) gate.classList.remove("is-open");
  }

  onReady(() => {
    ensureGate();

    if (mode === "protect") {
      if (!hasAccess()) openGate();
      return;
    }

    document.querySelectorAll("[data-access-entry]").forEach(entry => {
      entry.addEventListener("click", event => {
        event.preventDefault();
        const href = entry.getAttribute("href") || "test.html";
        if (hasAccess()) {
          window.location.href = href;
        } else {
          openGate(href);
        }
      });
    });
  });
})();
