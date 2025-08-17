const bodyParser = require("body-parser");
const express = require("express");
const path = require("path");

const app = express();
const HOST = "0.0.0.0";
const PORT = process.env.PORT || 8080;

const republic = process.env.PWD === "/usr/src/app" ? "./public" : "../public";

app.use("/", express.static(path.join(__dirname, republic)));
app.use(bodyParser.json());
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    res.header("Access-Control-Allowed-Methods", "DELETE, GET, OPTIONS, POST, PUT");
    next();
});
/**
 * GET (Request) listener
 */
// Admin
app.get("/admin/home", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
app.get("/admin/student-excusals", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
app.get("/admin/setup", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
app.get("/admin/setup/:roleType", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
app.get("/admin/manage-assessments/:action?/:id?/", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
app.get("/admin/student-opt-out", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
app.get("/admin/student-opt-out/:guardianId", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
app.get("/admin/student-opt-out/:guardianId/:studentNumber", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
app.get("/home", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
app.get("/home/:number", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
// Dev
app.get("/layout", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
app.get("/login-welcome/:studentNumber?", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});

app.listen(PORT, HOST, () => {
    /* eslint-disable no-console */
    console.log(`Server ${HOST} is listening on this port: ${PORT}`);
    console.log("static is here: ", path.join(__dirname, republic));
    /* eslint-enable no-console */
});
app.get("/notFound", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
/* Dev only */
app.get("/backdoor", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
app.get("/loadtest/home/:userName", (req, res) => {
    res.sendFile(path.join(__dirname, republic, "./index.html"));
});
