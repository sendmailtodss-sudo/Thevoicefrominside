// Invoke the candidate's actual Vercel-compatible handler. No writes, no credentials.
const fs = require("node:fs");
const path = require("node:path");
const root = process.argv[2];
const request = JSON.parse(fs.readFileSync(0, "utf8"));
const available = path.join(root, "api", "events.js");
const handler = require(
  fs.existsSync(available)
    ? available
    : path.join(root, "api", "unavailable.js"),
);
const output = { status: 200, headers: {}, body: "" };
const res = {
  setHeader(k, v) {
    output.headers[k] = v;
    return this;
  },
  status(n) {
    output.status = n;
    return this;
  },
  json(v) {
    output.headers["Content-Type"] = "application/json";
    output.body = JSON.stringify(v);
  },
  end(v) {
    output.body = String(v ?? "");
  },
};
Promise.resolve(handler(request, res))
  .then(() => process.stdout.write(JSON.stringify(output)))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
