/* Runs before first paint: returning visitors who chose English land on /en. */
(function () {
  try {
    var saved = localStorage.getItem("nubra.lang");
    if (location.pathname === "/" && saved === "en" && document.referrer.indexOf(location.origin) !== 0) {
      location.replace("/en" + location.search + location.hash);
    }
    var state = JSON.parse(localStorage.getItem("nubra.v1") || localStorage.getItem("nubra.demo.v1") || "{}");
    if (state.settings && state.settings.reduceMotion) document.documentElement.dataset.motion = "reduce";
    /* Outside Oman, prices wait for the visitor's currency instead of flashing rials first. */
    var country = state.settings && state.settings.country;
    if (country ? country !== "OM" : Intl.DateTimeFormat().resolvedOptions().timeZone !== "Asia/Muscat") document.documentElement.dataset.fx = "wait";
  } catch (e) { /* storage blocked: the default language is used */ }
})();
