/* Money Simple calculators. Everything runs in your browser; nothing is sent anywhere. */
(function () {
  "use strict";

  function groupIndian(n) {
    var s = String(Math.round(Math.abs(n)));
    if (s.length <= 3) return s;
    var last3 = s.slice(-3);
    var rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    return rest + "," + last3;
  }
  function inr(n) { return (n < 0 ? "-" : "") + "\u20B9" + groupIndian(n); }
  function words(n) {
    var a = Math.abs(n);
    if (a >= 1e7) return "about " + (a / 1e7).toFixed(2).replace(/\.?0+$/, "") + " crore";
    if (a >= 1e5) return "about " + (a / 1e5).toFixed(2).replace(/\.?0+$/, "") + " lakh";
    return "";
  }

  var calcs = {
    sip: function (v) {
      var P = v.monthly, n = v.years * 12, i = v.rate / 12 / 100;
      if (!(P > 0) || !(v.years > 0)) return { error: "Enter a monthly amount and a number of years." };
      var fv = i === 0 ? P * n : P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
      var invested = P * n;
      return { rows: [
        ["You put in", invested],
        ["Growth at " + v.rate + "% a year", fv - invested],
        ["Value after " + v.years + " years", fv, true]
      ], note: "Assumes the same return every year and a payment at the start of each month. Real returns move up and down and are not guaranteed." };
    },
    emi: function (v) {
      var P = v.loan, n = v.years * 12, r = v.rate / 12 / 100;
      if (!(P > 0) || !(v.years > 0)) return { error: "Enter a loan amount and a number of years." };
      var emi = r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
      var total = emi * n;
      return { rows: [
        ["Loan amount", P],
        ["Total interest you pay", total - P],
        ["Total you repay", total],
        ["Monthly EMI", emi, true]
      ], note: "Fixed interest rate, reducing balance. Processing fees and insurance are not included." };
    },
    fd: function (v) {
      var P = v.amount, t = v.years, m = v.freq, r = v.rate / 100;
      if (!(P > 0) || !(t > 0)) return { error: "Enter an amount and a number of years." };
      var A = P * Math.pow(1 + r / m, m * t);
      return { rows: [
        ["You deposit", P],
        ["Interest earned", A - P],
        ["Maturity amount", A, true]
      ], note: "Interest on a fixed deposit is taxable. Tax and TDS are not included here, and your bank's own compounding may differ slightly." };
    },
    emergency: function (v) {
      var E = v.expenses, M = v.months;
      if (!(E > 0)) return { error: "Enter your monthly expenses." };
      var target = E * M;
      var rows = [
        ["Your monthly expenses", E],
        ["Months of cover", M, false, "months"],
        ["Emergency fund target", target, true]
      ];
      var note = "Count only what you must pay: rent, food, bills, EMIs, insurance. Leave out shopping and holidays.";
      if (v.saving > 0) {
        var mo = Math.ceil(target / v.saving);
        rows.splice(2, 0, ["Time to build it at " + inr(v.saving) + " a month", mo, false, "months"]);
        note += " The time ignores any interest you earn on the savings.";
      }
      return { rows: rows, note: note };
    },
    inflation: function (v) {
      var C = v.cost, y = v.years, i = v.rate / 100;
      if (!(C > 0) || !(y > 0)) return { error: "Enter an amount and a number of years." };
      var future = C * Math.pow(1 + i, y);
      var worth = C / Math.pow(1 + i, y);
      return { rows: [
        ["What costs " + inr(C) + " today", C],
        ["Will cost about, in " + y + " years", future, true],
        ["In " + y + " years, " + inr(C) + " will buy only what this buys today", worth]
      ], note: "Assumes prices rise by the same percentage every year. Your own costs may rise faster or slower." };
    }
  };

  function num(el) { var x = parseFloat(el.value); return isNaN(x) ? 0 : x; }

  function render(form) {
    var type = form.getAttribute("data-calc");
    var values = {};
    form.querySelectorAll("[data-key]").forEach(function (el) { values[el.getAttribute("data-key")] = num(el); });
    var out = form.parentNode.querySelector("[data-out]");
    var res = calcs[type](values);
    if (res.error) { out.innerHTML = '<p class="msg">' + res.error + "</p>"; return; }
    var html = '<dl class="statement">';
    res.rows.forEach(function (r) {
      var unit = r[3];
      var val = unit ? (groupIndian(r[1]) + " " + unit) : inr(r[1]);
      var w = unit ? "" : words(r[1]);
      html += '<div class="row' + (r[2] ? " total" : "") + '"><dt>' + r[0] + "</dt><dd>" + val +
        (w ? '<span class="words">' + w + "</span>" : "") + "</dd></div>";
    });
    html += "</dl>";
    if (res.note) html += '<p class="note">' + res.note + "</p>";
    out.innerHTML = html;
  }

  document.querySelectorAll("form[data-calc]").forEach(function (form) {
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    // keep each slider and its number box in step
    form.querySelectorAll('input[type="range"]').forEach(function (range) {
      var box = form.querySelector("#" + range.getAttribute("data-for"));
      range.addEventListener("input", function () { box.value = range.value; render(form); });
      box.addEventListener("input", function () {
        var x = parseFloat(box.value);
        if (!isNaN(x)) range.value = Math.min(Math.max(x, range.min), range.max);
      });
    });
    form.addEventListener("input", function () { render(form); });
    form.addEventListener("change", function () { render(form); });
    render(form);
  });
})();
