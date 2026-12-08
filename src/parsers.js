"use strict";
// The standalone build supplies all modules and fonts as base64 here.
// The development page can load the same files directly from the local server.
const parsers = (() => {
  const sources = /* bundled modules */ null;
  const fonts = /* bundled fonts */ null;
  const urls = new Map();
  const bytes = data => Uint8Array.from(atob(data), c => c.charCodeAt(0));
  function url(name) {
    if (!sources) return new URL("./vendor/" + name + ".mjs", location.href).href;
    if (!Object.hasOwn(sources, name)) throw Error("Unknown parser");
    if (!urls.has(name)) {
      const file = new Blob([bytes(sources[name])], {type: "text/javascript"});
      urls.set(name, URL.createObjectURL(file));
    }
    return urls.get(name);
  }
  class LocalFonts {
    async fetch({filename}) {
      if (!Object.hasOwn(fonts, filename)) throw Error("Font unavailable");
      return bytes(fonts[filename]);
    }
  }
  const fontOptions = fonts
    ? {StandardFontDataFactory: LocalFonts, useWorkerFetch: false}
    : {standardFontDataUrl: new URL("./vendor/standard_fonts/", location.href).href};
  return {url, fontOptions};
})();
