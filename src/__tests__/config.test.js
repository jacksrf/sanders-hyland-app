import { getApiBaseUrl } from "../config";

const DEFAULT_BASE_URL = "https://sanders-hyland-server.herokuapp.com";

describe("The config module", () => {
  const original = process.env.REACT_APP_API_BASE_URL;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.REACT_APP_API_BASE_URL;
    } else {
      process.env.REACT_APP_API_BASE_URL = original;
    }
  });

  it("falls back to the production API when no override is set", () => {
    delete process.env.REACT_APP_API_BASE_URL;
    expect(getApiBaseUrl()).toBe(DEFAULT_BASE_URL);
  });

  it("uses REACT_APP_API_BASE_URL when set", () => {
    process.env.REACT_APP_API_BASE_URL = "http://localhost:4000";
    expect(getApiBaseUrl()).toBe("http://localhost:4000");
  });

  it("ignores a blank override", () => {
    process.env.REACT_APP_API_BASE_URL = "   ";
    expect(getApiBaseUrl()).toBe(DEFAULT_BASE_URL);
  });
});