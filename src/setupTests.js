import initFontAwesome from "./utils/initFontAwesome";

// Init fonts
initFontAwesome();

// Test mocks
require("jest-fetch-mock").enableMocks();

// jsdom (jest-environment-jsdom 27) lacks TextEncoder/TextDecoder, which
// @react-pdf/renderer needs at import time. Node's util provides them.
import { TextEncoder, TextDecoder } from "util";
if (typeof window !== "undefined" && !window.TextEncoder) {
  window.TextEncoder = TextEncoder;
  window.TextDecoder = TextDecoder;
}
