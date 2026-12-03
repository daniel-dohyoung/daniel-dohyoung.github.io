import { createApp } from "vue";
import DemoApp from "./DemoApp.vue";
import "../../assets/theme.css";
import "./style.css";
import "../../assets/tour.css";
import "./demo.css";

const themeParam = new URLSearchParams(window.location.search).get("theme")?.toLowerCase();
const theme = themeParam && ["orange", "ocean", "plum", "slate"].includes(themeParam) ? themeParam : null;
if (themeParam && !theme) {
  const normalizedUrl = new URL(location.href);
  normalizedUrl.searchParams.delete("theme");
  history.replaceState(null, "", normalizedUrl);
}
if (theme) {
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
