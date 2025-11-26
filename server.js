const express = require("express");
const session = require("express-session");
const passport = require("passport");
const Strategy = require("passport-discord").Strategy;
const path = require("path");
const fs = require("fs");

const settings = require("./config/settings.json");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ----------------------------
//  SESSION / PASSPORT
// ----------------------------
app.use(session({
    secret: "zxrp_manager_secret",
    resave: false,
    saveUninitialized: false
}));

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

passport.use(new Strategy({
    clientID: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    callbackURL: process.env.REDIRECT_URI,
    scope: ["identify", "guilds"]
}, (accessToken, refreshToken, profile, done) => done(null, profile)));

app.use(passport.initialize());
app.use(passport.session());

// ----------------------------
//  LOGIN ROUTES
// ----------------------------
app.get("/login", passport.authenticate("discord"));
app.get("/callback",
    passport.authenticate("discord", { failureRedirect: "/" }),
    (req, res) => res.redirect("/dashboard")
);

function checkAuth(req, res, next) {
    if (!req.isAuthenticated()) return res.redirect("/login");
    next();
}

// ----------------------------
//  STATIC FILES
// ----------------------------
app.use("/dashboard", checkAuth, express.static("dashboard"));
app.use("/public", express.static("public"));

// ----------------------------
//  API — SAVE DASHBOARD SETTINGS
// ----------------------------
app.post("/api/saveSettings", checkAuth, (req, res) => {
    fs.writeFileSync("./config/settings.json", JSON.stringify(req.body, null, 2));
    return res.json({ success: true });
});

// Ticket settings
app.get("/api/getSettings", (req, res) => {
    res.json(settings);
});

// ----------------------------
//  HOME
// ----------------------------
app.get("/", (req, res) => {
    res.send(`<h1>ZXRP MANAGER</h1><a href="/login">Login with Discord</a>`);
});

// ----------------------------
//  START SERVER
// ----------------------------
app.listen(3000, () => console.log("Dashboard running on port 3000"));