// Keep the CLI's authentication, sandbox, runtime and postMessage bridge.
// Only the local root gets a presentation layout. /dashboard retains all tools.
const { Server } = require("node:net");
const listen = Server.prototype.listen;
const layout = `<style>
html,body,body main,#frame,#frame iframe#app{
  margin:0!important;padding:0!important;display:block!important;
  width:100%!important;height:100%!important;min-width:0!important;
  min-height:0!important;max-width:none!important;max-height:none!important;
  border:none!important;border-radius:0!important;overflow:hidden!important;
  background:#0b0c11!important;box-shadow:none!important
}
body>header,body>aside,#frame .titlebar{display:none!important}
</style>`;
function styleHome(req, res) {
  if (req.method !== "GET" || req.url.split("?")[0] !== "/") return;
  const end = res.end;
  res.end = function (html, ...args) {
    if (typeof html === "string" && html.includes('id="iframe-src"')) {
      html = html
        .replace(/<title>.*?<\/title>/, "<title>TripDeck · 旅绘</title>")
        .replace("</head>", layout + "</head>");
    }
    return end.call(this, html, ...args);
  };
}
Server.prototype.listen = function (port, ...args) {
  if ([5181, 5182].includes(Number(port)) && typeof args[0] === "function") {
    this.prependListener("request", styleHome);
    return listen.call(this, Number(port), "127.0.0.1", ...args);
  }
  return listen.call(this, port, ...args);
};
