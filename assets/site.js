const sectionNav = document.querySelector("[data-section-nav]");

for (const duration of document.querySelectorAll("[data-career-start]")) {
  const [startYear, startMonth] = duration.dataset.careerStart.split("-").map(Number);
  const now = new Date();
  const months = (now.getFullYear() - startYear) * 12 + now.getMonth() + 1 - startMonth;
  if (months >= 0) {
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    const parts = [];
    if (years) parts.push(`${years}년`);
    if (remainingMonths || !years) parts.push(`${Math.max(remainingMonths, 1)}개월`);
    duration.textContent = `· 약 ${parts.join(" ")}`;
  }
}

if (sectionNav && "IntersectionObserver" in window) {
  const links = [...sectionNav.querySelectorAll('a[href^="#"]')];
  const targets = links.map((link) => document.getElementById(link.hash.slice(1))).filter(Boolean);
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.find((item) => item.isIntersecting);
      if (!entry) return;
      for (const link of links) {
        if (link.hash === "#" + entry.target.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    },
    { rootMargin: "-10% 0px -68% 0px" },
  );
  for (const target of targets) observer.observe(target);
}

const viewer = document.querySelector("#image-viewer");
if (viewer && typeof viewer.showModal === "function") {
  const fullImage = viewer.querySelector("img");
  const caption = viewer.querySelector("#image-viewer-caption");
  let opener;
  for (const button of document.querySelectorAll("[data-zoom]")) {
    button.addEventListener("click", () => {
      const image = button.querySelector("img");
      opener = button;
      fullImage.src = image.currentSrc || image.src;
      fullImage.alt = image.alt;
      caption.textContent = button.closest("figure").querySelector("figcaption strong").textContent;
      viewer.showModal();
    });
  }
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => opener?.focus());
}

const erpArchifyFrame = document.querySelector(".erp-archify-diagram iframe");
if (erpArchifyFrame) {
  const enlargeErpDiagramText = () => {
    const diagram = erpArchifyFrame.contentDocument;
    if (!diagram?.querySelector("svg")) return;
    for (const label of diagram.querySelectorAll("svg text[data-node-label]")) {
      label.setAttribute("font-size", "18");
    }
    for (const detail of diagram.querySelectorAll('svg text[data-detail="context"]')) {
      detail.setAttribute("font-size", "12");
    }
    for (const edge of diagram.querySelectorAll('svg text[class^="t-edge-"]')) {
      edge.setAttribute("font-size", "11");
    }
    erpArchifyFrame.style.height = Math.ceil(diagram.documentElement.scrollHeight) + "px";
  };
  erpArchifyFrame.addEventListener("load", enlargeErpDiagramText);
  window.addEventListener("resize", enlargeErpDiagramText);
  enlargeErpDiagramText();
}

const paymentArchifyFrame = document.querySelector(".payment-archify-diagram iframe");
if (paymentArchifyFrame) {
  const fitPaymentDiagram = () => {
    const diagram = paymentArchifyFrame.contentDocument;
    if (!diagram?.querySelector("svg")) return;
    for (const label of diagram.querySelectorAll("svg text[data-node-label]")) {
      label.setAttribute("font-size", "18");
    }
    for (const detail of diagram.querySelectorAll('svg text[data-detail="context"]')) {
      detail.setAttribute("font-size", "12");
    }
    for (const group of diagram.querySelectorAll("svg g[data-edge-label]")) {
      const label = group.querySelector("text");
      const mask = group.querySelector("rect");
      if (!label || !mask) continue;
      label.setAttribute("font-size", "12");
      const bounds = label.getBBox();
      mask.setAttribute("x", String(bounds.x - 8));
      mask.setAttribute("y", String(bounds.y - 4));
      mask.setAttribute("width", String(bounds.width + 16));
      mask.setAttribute("height", String(bounds.height + 8));
    }
    paymentArchifyFrame.style.height = Math.ceil(diagram.documentElement.scrollHeight) + "px";
  };
  paymentArchifyFrame.addEventListener("load", fitPaymentDiagram);
  window.addEventListener("resize", fitPaymentDiagram);
  fitPaymentDiagram();
}

for (const frame of document.querySelectorAll(".case-diagram iframe, .agent-archify-diagram iframe")) {
  const fitHeight = () => {
    const doc = frame.contentDocument;
    if (!doc?.body) return;
    const height = `${Math.ceil(Math.max(doc.documentElement.scrollHeight, doc.body.scrollHeight))}px`;
    if (frame.style.height !== height) frame.style.height = height;
  };
  frame.addEventListener("load", () => {
    fitHeight();
    frame.contentDocument?.fonts?.ready.then(fitHeight);
    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(fitHeight);
      observer.observe(frame.contentDocument.documentElement);
      observer.observe(frame.contentDocument.body);
    }
  });
  window.addEventListener("resize", fitHeight);
  if (frame.contentDocument?.readyState === "complete") fitHeight();
}

const demoFrame = document.querySelector("[data-demo-frame]");
if (demoFrame && "ResizeObserver" in window) {
  let demoObserver;
  const initialHash = window.location.hash;
  let firstFit = true;
  const fitDemo = () => {
    demoObserver?.disconnect();
    const demoApp = demoFrame.contentDocument?.getElementById("app");
    if (!demoApp) return;
    demoObserver = new ResizeObserver(() => {
      const height = Math.ceil(demoApp.getBoundingClientRect().height);
      if (height <= 0) return;
      demoFrame.style.height = height + "px";
      if (!firstFit) return;
      firstFit = false;
      // A direct link below the demo can land before its final height is known.
      const anchor = window.location.hash === initialHash && document.getElementById(initialHash.slice(1));
      if (anchor && (demoFrame.compareDocumentPosition(anchor) & Node.DOCUMENT_POSITION_FOLLOWING)) {
        anchor.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
    demoObserver.observe(demoApp);
  };
  demoFrame.addEventListener("load", fitDemo);
  fitDemo();
}

const chatbotScript = document.createElement("script");
chatbotScript.type = "module";
chatbotScript.src = new URL("./chatbot.js", document.currentScript.src);
document.head.append(chatbotScript);
