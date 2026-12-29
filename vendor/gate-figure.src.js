import { slow } from "@lucasmarkes/hairline";

/* Crates riding a belt through a gate. Reduced motion holds it still (the library does that itself). */
const host = document.getElementById("gate-figure");
if (host) {
  const theme = () => (document.documentElement.getAttribute("data-mode") === "dark" ? "dark" : "light");
  const figure = slow(host, { play: true, theme: theme(), label: "Crates on a belt pass through a gate" });
  new MutationObserver(() => figure.update({ theme: theme() })).observe(document.documentElement, { attributeFilter: ["data-mode"] });
}
