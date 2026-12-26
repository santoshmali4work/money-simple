/* Accessible tab switching for the combined investment calculator. */
(function () {
  "use strict";
  var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-tab]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".investment-panel"));
  if (!buttons.length || !panels.length) return;

  function activate(name, updateUrl, moveFocus) {
    buttons.forEach(function (button) {
      var active = button.getAttribute("data-tab") === name;
      button.setAttribute("aria-selected", active ? "true" : "false");
      button.tabIndex = active ? 0 : -1;
      if (active && moveFocus) button.focus();
    });
    panels.forEach(function (panel) {
      var active = panel.id === "panel-" + name;
      panel.hidden = !active;
      panel.setAttribute("aria-hidden", active ? "false" : "true");
    });
    if (updateUrl && window.history && window.history.replaceState) {
      var url = new URL(window.location.href);
      url.searchParams.set("tab", name);
      window.history.replaceState({}, "", url.toString());
    }
  }

  buttons.forEach(function (button, index) {
    button.addEventListener("click", function () {
      activate(button.getAttribute("data-tab"), true, false);
    });
    button.addEventListener("keydown", function (event) {
      var next = index;
      if (event.key === "ArrowRight") next = (index + 1) % buttons.length;
      else if (event.key === "ArrowLeft") next = (index + buttons.length - 1) % buttons.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = buttons.length - 1;
      else return;
      event.preventDefault();
      activate(buttons[next].getAttribute("data-tab"), true, true);
    });
  });

  var requested = new URLSearchParams(window.location.search).get("tab");
  var initial = buttons.some(function (button) { return button.getAttribute("data-tab") === requested; }) ? requested : "sip";
  activate(initial, false, false);
})();