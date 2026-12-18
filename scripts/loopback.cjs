// Anna CLI 0.1.77 passes just a numeric port. Limit its local dev bridge
// to this computer, including when the bridge uses a signed-in account.
const { Server } = require("node:net");
const listen = Server.prototype.listen;
Server.prototype.listen = function (port, ...args) {
  if ([5181, 5182].includes(Number(port)) && typeof args[0] === "function") {
    return listen.call(this, Number(port), "127.0.0.1", ...args);
  }
  return listen.call(this, port, ...args);
};
