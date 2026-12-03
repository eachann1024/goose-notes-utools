// 由 scripts/utools-build.js 从 src/lib/serviceUrl.ts 生成，请改源文件。
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var serviceUrl_exports = {};
__export(serviceUrl_exports, {
  isServiceUrlAllowed: () => isServiceUrlAllowed
});
module.exports = __toCommonJS(serviceUrl_exports);
function isServiceUrlAllowed(url) {
  if (url.protocol === "https:") return true;
  if (url.protocol !== "http:") return false;
  const host = url.hostname.replace(/\.$/, "");
  if (host === "localhost" || host === "[::1]" || host !== ".local" && host.endsWith(".local")) {
    return true;
  }
  if (/^\[(?:f[cd][0-9a-f]{2}|fe[89ab][0-9a-f]):/.test(host)) return true;
  if (!/^[0-9]{1,3}(?:\.[0-9]{1,3}){3}$/.test(host)) return false;
  const [first, second] = host.split(".").map(Number);
  return first === 127 || first === 10 || first === 172 && second >= 16 && second <= 31 || first === 192 && second === 168;
}
