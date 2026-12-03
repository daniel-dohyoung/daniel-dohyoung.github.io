import { createApp } from "vue";
import DemoApp from "./DemoApp.vue";
import "../../assets/theme.css";
import "./style.css";
import "./demo.css";

const theme = new URLSearchParams(window.location.search).get("theme")?.toLowerCase();
if (theme && ["pwc", "ocean", "plum", "slate"].includes(theme)) {
  document.documentElement.dataset.theme = theme;
  document.addEventListener("click", (event) => {
    const anchor = (event.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
    if (!anchor) return;
    const url = new URL(anchor.href);
    if (url.origin !== location.origin) return;
    url.searchParams.set("theme", theme);
    anchor.href = url.href;
  }, true);
}

createApp(DemoApp).mount("#app");
