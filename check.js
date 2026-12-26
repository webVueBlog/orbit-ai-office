import { chromium } from "playwright";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on("pageerror", console.error);
await p.goto("http://127.0.0.1:5173");
await p.waitForTimeout(1200);
await p.screenshot({ path: "Orbit.png" });
await p.click("footer button");
console.log(await p.innerText("aside"));
await p.click("#pause");
const dl = p.waitForEvent("download");
await p.evaluate(() => window.exportOffice());
await (await dl).saveAs("Orbit.glb");
await p.click("#meeting");
await p.waitForFunction(
  () => document.querySelector("em").textContent === "会议中",
);
await p.screenshot({ path: "/tmp/mtg.png" });
await p.click("#meeting");
await p.setViewportSize({ width: 390, height: 844 });
await p.waitForFunction(
  () => document.querySelector("em").textContent === "思考中",
);
await p.screenshot({ path: "/tmp/mobile.png" });
await b.close();
