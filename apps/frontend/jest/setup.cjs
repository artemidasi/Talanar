const { TextDecoder, TextEncoder } = require("node:util");

globalThis.TextEncoder = TextEncoder;
globalThis.TextDecoder = TextDecoder;

window.localStorage.setItem("talanar.language", "ru");
window.localStorage.setItem("talanar.audience", "individual");
