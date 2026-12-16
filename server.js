const express = require("express");
const morgan = require("morgan");
const helmet = require("helmet");
const {
  join
} = require("path");

const app = express();

const port = process.env.SERVER_PORT || 3002;

app.use(morgan("dev"));

app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);

app.use(express.static(join(__dirname, "build")));

// Any other path is a page of the single-page app (for example the
// /reset-password link in password reset emails), so serve index.html and
// let the router show it.
app.get("*", (req, res) => {
  res.sendFile(join(__dirname, "build", "index.html"));
});

app.listen(port, () => console.log(`Server listening on port ${port}`));
