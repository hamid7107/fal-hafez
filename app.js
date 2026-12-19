(function () {
  "use strict";

  var intro = document.getElementById("intro");
  var result = document.getElementById("result");
  var card = document.getElementById("card");
  var drawBtn = document.getElementById("drawBtn");
  var againBtn = document.getElementById("againBtn");
  var ghazalNumber = document.getElementById("ghazalNumber");
  var versesEl = document.getElementById("verses");
  var interpretationEl = document.getElementById("interpretation");
  var altEl = document.getElementById("altInterpretation");
  var hint = intro.querySelector(".hint");

  var ghazals = [];
  var lastId = null;
  var busy = false;
  var loadFailed = false;

  var PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  var originalDrawLabel = drawBtn.querySelector(".btn-label").textContent;

  function toPersianDigits(value) {
    return String(value).replace(/\d/g, function (d) {
      return PERSIAN_DIGITS[Number(d)];
    });
  }

  function loadGhazals() {
    return fetch("data/ghazals.json")
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!Array.isArray(data) || data.length === 0) {
          throw new Error("Empty data");
        }
        ghazals = data;
        loadFailed = false;
      });
  }

  function pickRandom() {
    if (ghazals.length === 1) return ghazals[0];
    var pick;
    do {
      pick = ghazals[Math.floor(Math.random() * ghazals.length)];
    } while (pick.id === lastId);
    lastId = pick.id;
    return pick;
  }

  function render(ghazal) {
    ghazalNumber.textContent = "غزل شمارهٔ " + toPersianDigits(ghazal.id);

    versesEl.textContent = "";
    ghazal.couplets.forEach(function (couplet) {
      var bayt = document.createElement("div");
      bayt.className = "bayt";
      couplet.forEach(function (mesra) {
        var span = document.createElement("span");
        span.textContent = mesra;
        bayt.appendChild(span);
      });
      versesEl.appendChild(bayt);
    });

    interpretationEl.textContent = ghazal.interpretation;

    if (ghazal.alt) {
      altEl.textContent = ghazal.alt;
      altEl.hidden = false;
    } else {
      altEl.textContent = "";
      altEl.hidden = true;
    }
  }

  function showResult(ghazal) {
    intro.hidden = true;
    result.hidden = false;
    render(ghazal);
    result.classList.remove("is-switching");
    card.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setDrawReady(ready) {
    drawBtn.disabled = !ready;
    drawBtn.querySelector(".btn-label").textContent = ready ? originalDrawLabel : "";
    if (ready) {
      hint.textContent = "دلت را پاک کن، نیت کن و دکمه را بزن.";
      hint.style.color = "";
    }
  }

  function draw() {
    if (busy) return;

    if (ghazals.length === 0) {
      if (loadFailed) {
        setDrawReady(false);
        loadGhazals()
          .then(function () {
            setDrawReady(true);
            busy = false;
            draw();
          })
          .catch(function () {
            busy = false;
            showLoadError();
          });
        busy = true;
      }
      return;
    }

    var firstDraw = result.hidden;
    var btn = firstDraw ? drawBtn : againBtn;
    var label = btn.querySelector(".btn-label");
    var previousLabel = label.textContent;

    busy = true;
    btn.disabled = true;
    if (firstDraw) {
      label.textContent = "در حال گرفتن فال…";
    } else {
      result.classList.add("is-switching");
    }

    setTimeout(function () {
      showResult(pickRandom());
      label.textContent = previousLabel;
      btn.disabled = false;
      busy = false;
    }, firstDraw ? 650 : 260);
  }

  function showLoadError() {
    loadFailed = true;
    intro.hidden = false;
    result.hidden = true;
    setDrawReady(true);
    hint.textContent = "ارتباط با دیوان برقرار نشد. یک بار دیگر دکمه را بزن.";
    hint.style.color = "#f0b3a0";
  }

  drawBtn.addEventListener("click", draw);
  againBtn.addEventListener("click", draw);

  [drawBtn, againBtn].forEach(function (btn) {
    btn.addEventListener("dblclick", function (e) {
      e.preventDefault();
    });
  });

  setDrawReady(false);

  loadGhazals()
    .then(function () {
      setDrawReady(true);
    })
    .catch(function () {
      showLoadError();
    });
})();
