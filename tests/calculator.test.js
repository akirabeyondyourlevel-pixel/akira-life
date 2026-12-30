import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { indexedDB, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = indexedDB;
globalThis.IDBKeyRange = IDBKeyRange;
await import("../core.js");
await import("../calculator.js");

const core = globalThis.AkiraCore;
const calculator = globalThis.AkiraCalculator.create(core);
const backupPassphrase = "calculator backup phrase";

test("safe expression parser handles precedence, grouping, percent, decimals, and negatives", () => {
  assert.equal(calculator.evaluate("2 + 3 * 4"), 14);
  assert.equal(calculator.evaluate("(2 + 3) * 4"), 20);
  assert.equal(calculator.evaluate("-2.5 * (3 + 1)"), -10);
  assert.equal(calculator.evaluate("10% + 0.2"), 0.3);
  assert.equal(calculator.evaluate("50% * 20"), 10);
  assert.equal(calculator.evaluate("-(-3)"), 3);
  assert.equal(calculator.evaluate("1 / 3"), 0.333333333333);
  assert.equal(calculator.evaluate("4 - 10"), -6);
  assert.throws(() => calculator.evaluate("1 / 0"), /membagi dengan nol/);
  assert.throws(() => calculator.evaluate("2 +"), /tidak lengkap/);
  assert.throws(() => calculator.evaluate("2 * (3 + 1"), /kurung/);
  assert.throws(() => calculator.evaluate("2(3)"), /tidak valid/);
  assert.throws(() => calculator.evaluate("1; alert(1)"), /Karakter tidak didukung/);
  assert.throws(() => calculator.evaluate("1e3"), /tidak didukung|tidak valid/);
  assert.throws(() => calculator.evaluate(`${"(".repeat(65)}1${")".repeat(65)}`), /terlalu bersarang/);
});

test("financial calculators validate inputs and calculate percentage, discount, tax, profit, installments, and difference", () => {
  assert.equal(calculator.calculateFinance("change", { before: "100", after: "125" }).result, 25);
  assert.equal(calculator.calculateFinance("change", { before: "100", after: "75" }).result, -25);
  assert.equal(calculator.calculateFinance("discount", { price: "100", rate: "25" }).result, 75);
  assert.match(calculator.calculateFinance("discount", { price: "100", rate: "25" }).details, /Potongan 25/);
  assert.equal(calculator.calculateFinance("surcharge", { base: "200", rate: "10" }).result, 220);
  const profit = calculator.calculateFinance("profit", { cost: "80", sale: "100" });
  assert.equal(profit.result, 20);
  assert.match(profit.details, /Margin 20%; markup 25%/);
  const installment = calculator.calculateFinance("installment", { principal: "1200", annualRate: "12", months: "12" });
  assert.equal(installment.result, 112);
  assert.match(installment.details, /total pembayaran 1344/);
  assert.equal(calculator.calculateFinance("difference", { first: "-3", second: "4" }).result, 7);
  assert.throws(() => calculator.calculateFinance("change", { before: "0", after: "1" }), /tidak boleh nol/);
  assert.throws(() => calculator.calculateFinance("discount", { price: "100", rate: "101" }), /antara 0% sampai 100%/);
  assert.throws(() => calculator.calculateFinance("installment", { principal: "100", annualRate: "5", months: "1.5" }), /jumlah bulan bulat/);
  assert.throws(() => calculator.calculateFinance("difference", { first: "", second: "2" }), /harus diisi/);
});

test("unit conversions cover all categories, manual currency, correct rounding, and invalid absolute temperatures", () => {
  const cases = [
    ["length", "km", "m", 1, 1000],
    ["weight", "kg", "g", 1, 1000],
    ["temperature", "C", "F", 0, 32],
    ["area", "ha", "m2", 1, 10_000],
    ["volume", "l", "ml", 1, 1000],
    ["time", "h", "s", 1, 3600],
    ["speed", "km/h", "m/s", 36, 10],
    ["data", "MiB", "KiB", 1, 1024]
  ];
  for (const [category, from, to, value, expected] of cases) {
    assert.equal(calculator.convert({ category, from, to, value }).value, expected, `${category} conversion`);
  }
  assert.equal(calculator.convert({ category: "length", from: "mi", to: "km", value: 1 }).value, 1.609344);
  const currency = calculator.convert({ category: "currency", fromCurrency: "IDR", toCurrency: "USD", rate: "0.000065", value: "100000" });
  assert.equal(currency.value, 6.5);
  assert.match(currency.explanation, /1 IDR = 0.000065 USD/);
  assert.throws(() => calculator.convert({ category: "temperature", from: "C", to: "K", value: -274 }), /nol mutlak/);
  assert.throws(() => calculator.convert({ category: "currency", fromCurrency: "IDR", toCurrency: "USD", rate: 0, value: 1 }), /lebih besar dari nol/);
  assert.throws(() => calculator.convert({ category: "length", from: "km", to: "kg", value: 1 }), /tidak tersedia/);
  assert.equal(Object.keys(calculator.conversionCategories()).length, 9);
});

test("calculation history persists in Core and survives backup restore", async () => {
  await core.open();
  await core.migrateLegacy(null);
  const expressionId = await calculator.addHistory({ expression: "(2 + 3) * 4", result: 20, type: "expression" });
  const conversionId = await calculator.addHistory({ expression: "Konversi 1 km ke m", result: 1000, resultLabel: "1000 Meter (m)", details: "Satuan SI", type: "conversion-length" });
  await assert.rejects(calculator.addHistory({ expression: "  ", result: 1 }), /wajib diisi/);
  assert.equal((await calculator.history()).length, 2);
  assert.equal((await core.search("(2 + 3) * 4")).some(row => row.store === "calculations" && row.id === expressionId), true);

  await core.close();
  await core.open();
  assert.equal((await calculator.history()).length, 2);
  const backup = await core.backup.create(backupPassphrase);
  assert.equal(await calculator.deleteHistory(conversionId), true);
  assert.equal(await calculator.clearHistory(), 1);
  assert.equal((await calculator.history()).length, 0);

  const prepared = await core.backup.prepareRestore(backup, backupPassphrase);
  await core.backup.restore(prepared);
  const restored = await calculator.history();
  assert.equal(restored.length, 2);
  assert.equal(restored.find(row => row.id === expressionId).result, 20);
  assert.equal(restored.find(row => row.id === conversionId).details, "Satuan SI");
  assert.equal(restored.find(row => row.id === conversionId).resultLabel, "1000 Meter (m)");
  assert.equal(await calculator.clearHistory(), 2);
  await core.close();
});

test("calculator source does not use dynamic code execution", async () => {
  const source = await fs.readFile(new URL("../calculator.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /\beval\s*\(|\bFunction\s*\(/);
});


test("mobile calculator uses the in-app keypad without opening the system keyboard", async () => {
  const appSource = await fs.readFile(new URL("../app.js", import.meta.url), "utf8");
  assert.match(appSource, /id="calculatorExpression"[^>]*inputmode="none"[^>]*readonly/);
  assert.match(appSource, /aria-readonly="true"/);
  assert.match(appSource, /data-calculator-key/);
  assert.match(appSource, /input\.focus\(\)/);
});

test("mobile calculator layout reserves space above bottom navigation and scales keypad to viewport height", async () => {
  const cssSource = await fs.readFile(new URL("../style.css", import.meta.url), "utf8");
  assert.match(cssSource, /\.app:has\(\.calculator-tabs\)/);
  assert.match(cssSource, /padding-bottom:\s*calc\(76px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(cssSource, /min-height:\s*clamp\(38px, 5\.4dvh, 48px\)/);
  assert.match(cssSource, /max-height:\s*760px/);
});


test("calculator keypad retains focus on the read-only display without restoring editable text input", async () => {
  const appSource = await fs.readFile(new URL("../app.js", import.meta.url), "utf8");
  const keypadStart = appSource.indexOf('panel.querySelector(".calculator-keypad").onclick');
  const copyHandlerStart = appSource.indexOf('document.getElementById("copyCalculatorResult").onclick', keypadStart);
  assert.notEqual(keypadStart, -1);
  assert.notEqual(copyHandlerStart, -1);
  const keypadHandler = appSource.slice(keypadStart, copyHandlerStart);
  assert.match(keypadHandler, /input\.value = calculatorExpression/);
  assert.match(keypadHandler, /input\.focus\(\)/);
  assert.doesNotMatch(appSource, /id="calculatorExpression"[^>]*inputmode="decimal"/);
});
