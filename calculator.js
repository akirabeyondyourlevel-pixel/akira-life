(() => {
  "use strict";

  const MODULE = "Kalkulator";
  const MAX_EXPRESSION_LENGTH = 512;
  const MAX_TOKENS = 256;
  const MAX_DEPTH = 64;

  const CONVERSIONS = {
    length: {
      label: "Panjang",
      units: { mm: ["Milimeter", 0.001], cm: ["Sentimeter", 0.01], m: ["Meter", 1], km: ["Kilometer", 1000], in: ["Inci", 0.0254], ft: ["Kaki", 0.3048], yd: ["Yard", 0.9144], mi: ["Mil", 1609.344] }
    },
    weight: {
      label: "Berat",
      units: { mg: ["Miligram", 0.001], g: ["Gram", 1], kg: ["Kilogram", 1000], t: ["Ton metrik", 1_000_000], oz: ["Ounce internasional (oz)", 28.349523125], lb: ["Pon (lb)", 453.59237] }
    },
    temperature: {
      label: "Suhu",
      units: { C: ["Celsius"], F: ["Fahrenheit"], K: ["Kelvin"] }
    },
    area: {
      label: "Luas",
      units: { mm2: ["Milimeter persegi", 0.000001], cm2: ["Sentimeter persegi", 0.0001], m2: ["Meter persegi", 1], km2: ["Kilometer persegi", 1_000_000], ha: ["Hektare", 10_000], acre: ["Acre", 4046.8564224], ft2: ["Kaki persegi", 0.09290304] }
    },
    volume: {
      label: "Volume",
      units: { ml: ["Mililiter", 0.000001], l: ["Liter", 0.001], m3: ["Meter kubik", 1], cm3: ["Sentimeter kubik", 0.000001], cup: ["Cangkir AS", 0.0002365882365], gal: ["Galon AS", 0.003785411784] }
    },
    time: {
      label: "Waktu",
      units: { ms: ["Milidetik", 0.001], s: ["Detik", 1], min: ["Menit", 60], h: ["Jam", 3600], d: ["Hari", 86400], wk: ["Minggu", 604800] }
    },
    speed: {
      label: "Kecepatan",
      units: { "m/s": ["Meter per detik", 1], "km/h": ["Kilometer per jam", 1 / 3.6], mph: ["Mil per jam", 0.44704], "ft/s": ["Kaki per detik", 0.3048], kn: ["Knot", 0.5144444444444445] }
    },
    data: {
      label: "Data digital (basis bit; KB/MB/GB desimal, KiB/MiB/GiB biner)",
      units: { bit: ["Bit", 1], B: ["Byte", 8], KB: ["Kilobyte (SI)", 8000], MB: ["Megabyte (SI)", 8_000_000], GB: ["Gigabyte (SI)", 8_000_000_000], KiB: ["Kibibyte (IEC)", 8192], MiB: ["Mebibyte (IEC)", 8_388_608], GiB: ["Gibibyte (IEC)", 8_589_934_592] }
    }
  };

  function finiteNumber(value, label = "Angka") {
    if (typeof value !== "number" && typeof value !== "string") {
      throw new TypeError(`${label} harus berupa angka yang valid.`);
    }
    if (typeof value === "string" && !value.trim()) {
      throw new TypeError(`${label} harus diisi dengan angka yang valid.`);
    }
    const number = typeof value === "number" ? value : Number(String(value ?? "").trim());
    if (!Number.isFinite(number)) throw new TypeError(`${label} harus berupa angka yang valid.`);
    return number;
  }

  function roundResult(value) {
    if (!Number.isFinite(value)) throw new RangeError("Hasil berada di luar rentang angka yang didukung.");
    if (value === 0) return 0;
    return Number(value.toPrecision(12));
  }

  function makeId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    if (!globalThis.crypto?.getRandomValues) throw new Error("Pembuatan ID aman tidak tersedia.");
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function tokenize(expression) {
    if (typeof expression !== "string" || !expression.trim()) throw new TypeError("Masukkan ekspresi matematika.");
    if (expression.length > MAX_EXPRESSION_LENGTH) throw new RangeError("Ekspresi terlalu panjang.");
    const tokens = [];
    let remaining = expression;
    while (remaining.length) {
      const whitespace = remaining.match(/^\s+/);
      if (whitespace) {
        remaining = remaining.slice(whitespace[0].length);
        continue;
      }
      const number = remaining.match(/^(?:\d+(?:\.\d*)?|\.\d+)/);
      if (number) {
        const value = Number(number[0]);
        if (!Number.isFinite(value)) throw new RangeError("Angka berada di luar rentang yang didukung.");
        tokens.push({ type: "number", value });
        remaining = remaining.slice(number[0].length);
      } else {
        const character = remaining[0];
        if (!"+-*/()%".includes(character)) throw new TypeError(`Karakter tidak didukung: ${character}`);
        tokens.push({ type: character, value: character });
        remaining = remaining.slice(1);
      }
      if (tokens.length > MAX_TOKENS) throw new RangeError("Ekspresi memiliki terlalu banyak bagian.");
    }
    return tokens;
  }

  function parseExpression(expression) {
    const tokens = tokenize(expression);
    let position = 0;
    const peek = () => tokens[position];
    const take = type => {
      if (peek()?.type !== type) return false;
      position++;
      return true;
    };
    const expect = type => {
      if (!take(type)) throw new TypeError("Ekspresi tidak lengkap atau tanda kurung tidak berpasangan.");
    };
    const checked = value => {
      if (!Number.isFinite(value)) throw new RangeError("Hasil berada di luar rentang angka yang didukung.");
      return value;
    };
    const primary = depth => {
      if (depth > MAX_DEPTH) throw new RangeError("Tanda kurung terlalu bersarang.");
      if (take("(")) {
        const value = additive(depth + 1);
        expect(")");
        return value;
      }
      if (!peek()) throw new TypeError("Ekspresi tidak lengkap: angka diharapkan.");
      if (peek()?.type !== "number") throw new TypeError("Ekspresi tidak valid: angka atau tanda kurung diharapkan.");
      return tokens[position++].value;
    };
    const postfix = depth => {
      let value = primary(depth);
      while (take("%")) value = checked(value / 100);
      return value;
    };
    const unary = depth => {
      if (take("+")) return unary(depth);
      if (take("-")) return checked(-unary(depth));
      return postfix(depth);
    };
    const multiplicative = depth => {
      let value = unary(depth);
      while (peek()?.type === "*" || peek()?.type === "/") {
        const operator = tokens[position++].type;
        const right = unary(depth);
        if (operator === "/" && right === 0) throw new RangeError("Tidak dapat membagi dengan nol.");
        value = checked(operator === "*" ? value * right : value / right);
      }
      return value;
    };
    const additive = depth => {
      let value = multiplicative(depth);
      while (peek()?.type === "+" || peek()?.type === "-") {
        const operator = tokens[position++].type;
        const right = multiplicative(depth);
        value = checked(operator === "+" ? value + right : value - right);
      }
      return value;
    };

    const result = additive(0);
    if (position !== tokens.length) throw new TypeError("Ekspresi tidak valid.");
    return roundResult(result);
  }

  function calculateFinance(type, input) {
    if (!input || typeof input !== "object") throw new TypeError("Masukkan data perhitungan.");
    let result;
    let details;
    let expression;
    switch (type) {
      case "change": {
        const before = finiteNumber(input.before, "Nilai awal");
        const after = finiteNumber(input.after, "Nilai akhir");
        if (before === 0) throw new RangeError("Nilai awal tidak boleh nol untuk menghitung persentase perubahan.");
        const difference = after - before;
        result = roundResult(difference / Math.abs(before) * 100);
        details = `Selisih ${roundResult(difference)} (${result >= 0 ? "kenaikan" : "penurunan"} ${roundResult(Math.abs(result))}%).`;
        expression = `Perubahan ${before} ke ${after}`;
        break;
      }
      case "discount": {
        const price = finiteNumber(input.price, "Harga");
        const rate = finiteNumber(input.rate, "Persentase diskon");
        if (price < 0 || rate < 0 || rate > 100) throw new RangeError("Harga harus nol atau lebih dan diskon harus antara 0% sampai 100%.");
        const savings = roundResult(price * rate / 100);
        result = roundResult(price - savings);
        details = `Potongan ${savings}; harga setelah diskon ${result}.`;
        expression = `Harga ${price} dikurangi diskon ${rate}%`;
        break;
      }
      case "surcharge": {
        const base = finiteNumber(input.base, "Harga dasar");
        const rate = finiteNumber(input.rate, "Persentase pajak/biaya");
        if (base < 0 || rate < 0) throw new RangeError("Harga dasar dan persentase pajak/biaya tidak boleh negatif.");
        const extra = roundResult(base * rate / 100);
        result = roundResult(base + extra);
        details = `Pajak/biaya tambahan ${extra}; total ${result}.`;
        expression = `Harga ${base} ditambah pajak/biaya ${rate}%`;
        break;
      }
      case "profit": {
        const cost = finiteNumber(input.cost, "Modal");
        const sale = finiteNumber(input.sale, "Harga jual");
        if (cost <= 0 || sale <= 0) throw new RangeError("Modal dan harga jual harus lebih dari nol.");
        const profit = sale - cost;
        const margin = profit / sale * 100;
        const markup = profit / cost * 100;
        result = roundResult(profit);
        details = `Margin ${roundResult(margin)}%; markup ${roundResult(markup)}%.`;
        expression = `Keuntungan: harga jual ${sale} dikurangi modal ${cost}`;
        break;
      }
      case "installment": {
        const principal = finiteNumber(input.principal, "Pokok pinjaman");
        const annualRate = finiteNumber(input.annualRate, "Bunga tahunan");
        const months = finiteNumber(input.months, "Jumlah bulan");
        if (principal <= 0 || annualRate < 0 || !Number.isSafeInteger(months) || months <= 0) {
          throw new RangeError("Pokok harus positif, bunga tidak negatif, dan tenor berupa jumlah bulan bulat positif.");
        }
        const interest = roundResult(principal * annualRate / 100 * months / 12);
        const total = roundResult(principal + interest);
        result = roundResult(total / months);
        details = `Bunga sederhana ${interest}; total pembayaran ${total}; cicilan per bulan ${result}.`;
        expression = `Cicilan sederhana ${principal}, bunga ${annualRate}% per tahun, ${months} bulan`;
        break;
      }
      case "difference": {
        const first = finiteNumber(input.first, "Angka pertama");
        const second = finiteNumber(input.second, "Angka kedua");
        result = roundResult(Math.abs(first - second));
        details = `Selisih absolut dari ${first} dan ${second}.`;
        expression = `Selisih ${first} dan ${second}`;
        break;
      }
      default:
        throw new TypeError("Jenis kalkulasi keuangan tidak dikenal.");
    }
    return { type, expression, result, details };
  }

  function convert(input) {
    if (!input || typeof input !== "object") throw new TypeError("Data konversi tidak valid.");
    const value = finiteNumber(input.value, "Nilai");
    const category = String(input.category || "");
    let result;
    let fromLabel;
    let toLabel;
    let explanation;
    if (category === "currency") {
      const from = String(input.fromCurrency || "").trim().slice(0, 20);
      const to = String(input.toCurrency || "").trim().slice(0, 20);
      const rate = finiteNumber(input.rate, "Kurs manual");
      if (!from || !to) throw new TypeError("Masukkan nama/kode mata uang asal dan tujuan.");
      if (rate <= 0) throw new RangeError("Kurs manual harus lebih besar dari nol.");
      result = roundResult(value * rate);
      fromLabel = from;
      toLabel = to;
      explanation = `Kurs manual: 1 ${from} = ${rate} ${to}.`;
    } else {
      const definition = CONVERSIONS[category];
      if (!definition) throw new TypeError("Kategori konversi tidak dikenal.");
      if (!Object.hasOwn(definition.units, input.from) || !Object.hasOwn(definition.units, input.to)) {
        throw new TypeError("Satuan asal atau tujuan tidak tersedia untuk kategori ini.");
      }
      fromLabel = `${definition.units[input.from][0]} (${input.from})`;
      toLabel = `${definition.units[input.to][0]} (${input.to})`;
      if (category === "temperature") {
        const toKelvin = (number, unit) => unit === "C" ? number + 273.15 : unit === "F" ? (number - 32) * 5 / 9 + 273.15 : number;
        const fromKelvin = (kelvin, unit) => unit === "C" ? kelvin - 273.15 : unit === "F" ? (kelvin - 273.15) * 9 / 5 + 32 : kelvin;
        const kelvin = toKelvin(value, input.from);
        if (kelvin < 0) throw new RangeError("Suhu tidak boleh berada di bawah nol mutlak.");
        result = roundResult(fromKelvin(kelvin, input.to));
      } else {
        const baseValue = value * definition.units[input.from][1];
        result = roundResult(baseValue / definition.units[input.to][1]);
      }
      explanation = category === "temperature"
        ? "Konversi mengikuti skala Celsius/Fahrenheit/Kelvin dan batas nol mutlak."
        : category === "data"
          ? "Basisnya bit; KB/MB/GB memakai kelipatan desimal dan KiB/MiB/GiB memakai kelipatan biner."
          : "Konversi dihitung melalui satuan dasar SI.";
    }
    return {
      category,
      value: result,
      fromLabel,
      toLabel,
      explanation,
      expression: `Konversi ${value} ${fromLabel} ke ${toLabel}`
    };
  }

  function create(core) {
    if (!core?.entities) throw new TypeError("Core System kalkulator tidak tersedia.");

    async function addHistory(input) {
      if (!input || typeof input !== "object") throw new TypeError("Riwayat kalkulasi tidak valid.");
      const expression = String(input.expression || "").trim();
      if (!expression || expression.length > 1000) throw new TypeError("Ekspresi riwayat wajib diisi dan maksimal 1000 karakter.");
      const result = finiteNumber(input.result, "Hasil");
      const row = {
        id: makeId(),
        module: MODULE,
        type: String(input.type || "expression").slice(0, 40),
        title: expression,
        expression,
        result: roundResult(result),
        resultLabel: String(input.resultLabel || "").slice(0, 100),
        details: String(input.details || "").slice(0, 1000),
        createdAt: new Date().toISOString()
      };
      await core.entities.put("calculations", row);
      return row.id;
    }

    async function history() {
      const rows = await core.entities.list("calculations");
      return rows.sort((left, right) => String(right.createdAt || "").localeCompare(String(left.createdAt || "")));
    }

    async function removeHistory(id) {
      return core.entities.delete("calculations", id);
    }

    async function clearHistory() {
      const rows = await history();
      for (const row of rows) await core.entities.delete("calculations", row.id);
      return rows.length;
    }

    return Object.freeze({
      MODULE,
      evaluate: parseExpression,
      calculateFinance,
      convert,
      conversionCategories: () => globalThis.AkiraCalculator.conversionCategories(),
      addHistory,
      history,
      deleteHistory: removeHistory,
      clearHistory
    });
  }

  globalThis.AkiraCalculator = Object.freeze({
    MODULE,
    parseExpression,
    calculateFinance,
    convert,
    conversionCategories: () => Object.fromEntries([
      ...Object.entries(CONVERSIONS).map(([key, value]) => [key, { label: value.label, units: Object.fromEntries(Object.entries(value.units).map(([unit, details]) => [unit, details[0]])) }]),
      ["currency", { label: "Mata uang (kurs manual)", units: {} }]
    ]),
    create
  });
})();
