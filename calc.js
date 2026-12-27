/* Money Simple calculators. Calculations stay in the browser; no inputs are transmitted. */
(function () {
  "use strict";

  function groupIndian(n) {
    var s = String(Math.round(Math.abs(n)));
    if (s.length <= 3) return s;
    return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + s.slice(-3);
  }
  function inr(n) {
    if (!Number.isFinite(n)) return "—";
    return (n < 0 ? "-" : "") + "₹" + groupIndian(n);
  }
  function words(n) {
    var a = Math.abs(n);
    if (a >= 1e7) return "about " + (a / 1e7).toFixed(2).replace(/\.?0+$/, "") + " crore";
    if (a >= 1e5) return "about " + (a / 1e5).toFixed(2).replace(/\.?0+$/, "") + " lakh";
    return "";
  }

  var calcs = {
    sip: function (v) {
      var balance = 0, invested = 0, monthly = Math.pow(1 + v.rate / 100, 1 / 12) - 1, months = v.years * 12;
      var payment = v.monthly, step = v.stepup || 0;
      for (var month = 1; month <= months; month++) {
        if (month > 1 && (month - 1) % 12 === 0) payment *= 1 + step / 100;
        balance = (balance + payment) * (1 + monthly);
        invested += payment;
      }
      return { rows: [["You put in", invested], ["Growth at " + v.rate + "% a year", balance - invested], ["Value after " + v.years + " years", balance, true]],
        note: "Treats the entered annual rate as an effective annual rate and converts it to an equivalent monthly rate. Assumes the same monthly return and a payment at the start of each month. The optional SIP increase is applied once every 12 months. Real returns move up and down and are not guaranteed." };
    },
    emi: function (v) {
      var P = v.loan, n = v.years * 12, r = v.rate / 1200;
      var emi = r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
      var balance = P, firstInterest = P * r, firstPrincipal = emi - firstInterest;
      var totalInterest = 0;
      for (var month = 0; month < n; month++) {
        var interest = balance * r;
        var principal = Math.min(balance, emi - interest);
        totalInterest += interest;
        balance = Math.max(0, balance - principal);
      }
      var total = P + totalInterest;
      return { rows: [["Loan amount", P], ["First month's principal", firstPrincipal], ["First month's interest", firstInterest], ["Total interest you pay", totalInterest], ["Total you repay", total], ["Monthly EMI", emi, true]],
        note: "Fixed interest rate, reducing balance. The principal share generally rises and the interest share falls as the balance reduces. Processing fees and insurance are not included." };
    },
    fd: function (v) {
      var P = v.amount, t = v.years, m = v.freq, r = v.rate / 100;
      var A = P * Math.pow(1 + r / m, m * t);
      var periods = m * t, periodicRate = r / m;
      var effective = (Math.pow(1 + periodicRate, m) - 1) * 100;
      return { rows: [["You deposit", P], ["Interest earned", A - P], ["Maturity amount", A, true]],
        note: "Interest is compounded " + (m === 1 ? "annually" : m === 2 ? "half-yearly" : m === 4 ? "quarterly" : "monthly") + " (" + periods + " compounding periods). The equivalent effective annual rate is about " + effective.toFixed(2) + "%. FD interest is taxable; tax and TDS are not included. Your bank's method may differ." };
    },
    emergency: function (v) {
      var target = v.expenses * v.months;
      var gap = Math.max(0, target - (v.current || 0));
      var rows = [["Your monthly expenses", v.expenses], ["Months of cover", v.months, false, "months"], ["Emergency fund target", target], ["Savings already set aside", v.current || 0], ["Remaining amount to build", gap, true]];
      var note = "Count only what you must pay: rent, food, bills, EMIs, insurance. Leave out shopping and holidays. Existing savings are deducted from your target; any amount above the target is not counted as a negative gap.";
      if (v.saving > 0) {
        rows.splice(4, 0, ["Time to build the remaining amount", gap === 0 ? 0 : Math.ceil(gap / v.saving), false, "months"]);
        note += " The time ignores any interest you earn on the savings.";
      }
      return { rows: rows, note: note };
    },
    stp: function (v) {
      var source = v.corpus, target = 0, transferred = 0, exhaustedAt = 0;
      var months = Math.round(v.years * 12);
      var sourceMonthly = Math.pow(1 + v.sourceRate / 100, 1 / 12) - 1;
      var targetMonthly = Math.pow(1 + v.targetRate / 100, 1 / 12) - 1;
      for (var month = 0; month < months; month++) {
        source *= 1 + sourceMonthly;
        target *= 1 + targetMonthly;
        var amount = Math.min(v.transfer, Math.max(0, source));
        source -= amount;
        target += amount;
        transferred += amount;
        if (source <= 0.005 && !exhaustedAt) exhaustedAt = month + 1;
      }
      var total = source + target;
      var rows = [["Initial source investment", v.corpus], ["Total transferred", transferred], ["Estimated source balance", source], ["Estimated target balance", target], ["Combined estimated value", total, true]];
      var note = "Assumes monthly returns at the effective rate equivalent to the annual assumptions, with transfers at month-end. Tax, exit load, fees and fund-house rules are not included. Actual NAVs fluctuate.";
      if (exhaustedAt) note += " The source balance was exhausted after approximately " + exhaustedAt + " months; no further transfers were made.";
      else note += " The source balance lasted through the selected transfer period.";
      return { rows: rows, note: note };
    },
    swp: function (v) {
      var balance = v.investment, withdrawn = 0, months = Math.round(v.years * 12), monthsPaid = 0;
      var monthly = Math.pow(1 + v.rate / 100, 1 / 12) - 1;
      for (var month = 0; month < months && balance > 0.005; month++) {
        balance *= 1 + monthly;
        var payout = Math.min(v.withdrawal, Math.max(0, balance));
        balance -= payout;
        withdrawn += payout;
        if (payout > 0) monthsPaid++;
      }
      var depleted = balance <= 0.005;
      if (depleted) balance = 0;
      var rows = [["Initial investment", v.investment], ["Total withdrawals", withdrawn], ["Months with a withdrawal", monthsPaid, false, "months"], ["Estimated remaining balance", balance, true]];
      var note = "Assumes monthly returns at the effective rate equivalent to the annual assumption, with withdrawals at month-end. Tax, exit load, fees and inflation are not included. An SWP redeems units; it is not guaranteed income.";
      if (depleted && monthsPaid < months) note += " The investment was exhausted before the selected period ended; withdrawals were possible for approximately " + monthsPaid + " months.";
      else if (depleted) note += " The balance is approximately exhausted by the end of the selected period.";
      return { rows: rows, note: note };
    },
    inflation: function (v) {
      var factor = Math.pow(1 + v.rate / 100, v.years);
      var future = v.cost * factor;
      var worth = v.cost / factor;
      return { rows: [["What costs " + inr(v.cost) + " today", v.cost], ["Will cost about, in " + v.years + " years", future, true],
        ["Today's purchasing power of " + inr(v.cost) + " in " + v.years + " years", worth]],
        note: "The first result estimates the future price of today's item. The second shows what a fixed " + inr(v.cost) + " would be worth in today's money after inflation. Assumes prices rise by the same percentage every year; your own costs may rise faster or slower." };
    }
  };

  function readValues(form) {
    var values = {}, error = "";
    form.querySelectorAll("[data-key]").forEach(function (el) {
      var raw = el.value.trim(), key = el.getAttribute("data-key");
      if (raw === "") { error = "Complete each field to see the estimate."; return; }
      var value = Number(raw), min = el.hasAttribute("min") ? Number(el.min) : 0;
      var max = el.hasAttribute("max") ? Number(el.max) : 1e12;
      if (!Number.isFinite(value)) { error = "Enter a valid number in each field."; return; }
      if (value < min || value > max) {
        error = "Enter a value between " + min + " and " + max + " for " + key + ".";
        return;
      }
      values[key] = value;
    });
    if (!error && values.rate !== undefined && values.rate > 100) error = "For this illustration, use an annual rate of 100% or less.";
    if (!error && values.years !== undefined && values.years > 100) error = "Use a period of 100 years or less.";
    if (!error && values.freq !== undefined && [1, 2, 4, 12].indexOf(values.freq) === -1) error = "Choose a valid interest frequency.";
    return { values: values, error: error };
  }

  function addText(parent, tag, className, value) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = value;
    parent.appendChild(el);
    return el;
  }

  function render(form) {
    var type = form.getAttribute("data-calc");
    var out = form.parentNode.querySelector("[data-out]");
    if (!out || !calcs[type]) return;
    var parsed = readValues(form);
    out.replaceChildren();
    if (parsed.error) { addText(out, "p", "msg", parsed.error); return; }

    var res = calcs[type](parsed.values);
    if (!res || !res.rows || res.rows.some(function (row) { return !Number.isFinite(row[1]); })) {
      addText(out, "p", "msg", "These values are too large to calculate. Try smaller numbers.");
      return;
    }
    var dl = document.createElement("dl");
    dl.className = "statement";
    res.rows.forEach(function (row) {
      var item = document.createElement("div");
      item.className = "row" + (row[2] ? " total" : "");
      var dt = addText(item, "dt", "", row[0]);
      var dd = document.createElement("dd");
      var value = row[3] ? groupIndian(row[1]) + " " + row[3] : inr(row[1]);
      dd.appendChild(document.createTextNode(value));
      var word = row[3] ? "" : words(row[1]);
      if (word) addText(dd, "span", "words", word);
      item.appendChild(dt);
      item.appendChild(dd);
      dl.appendChild(item);
    });
    out.appendChild(dl);
    if (res.note) addText(out, "p", "note", res.note);
  }

  document.querySelectorAll("form[data-calc]").forEach(function (form) {
    form.addEventListener("submit", function (event) { event.preventDefault(); });
    form.querySelectorAll('input[type="range"]').forEach(function (range) {
      var box = form.querySelector("#" + CSS.escape(range.getAttribute("data-for")));
      if (!box) return;
      range.addEventListener("input", function () { box.value = range.value; render(form); });
      box.addEventListener("input", function () {
        var value = Number(box.value);
        if (box.value.trim() !== "" && Number.isFinite(value)) {
          var min = Number(range.min), max = Number(range.max);
          if (value >= min && value <= max) range.value = String(value);
          else range.value = "";
        }
      });
    });
    form.addEventListener("input", function () { render(form); });
    form.addEventListener("change", function () { render(form); });
    render(form);
  });
})();
