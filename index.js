const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const users = [];
const doesExist = username => users.some(user => user.username === username);
const authenticatedUser = (username, password) => users.some(user => user.username === username && user.password === password);

const app = express();
const SECRET_KEY = "access";

app.use(express.json());

// Session middleware
app.use(session({
    secret: "fingerprint_customer",
    resave: true,
    saveUninitialized: true
}));

// ---------------- REGISTER ----------------
app.post("/customer/register", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: "Unable to register user." });
    if (doesExist(username)) return res.status(409).json({ message: "User already exists!" });

    users.push({ username, password });
    return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// ---------------- LOGIN ----------------
app.post("/customer/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) return res.status(400).json({ message: "Error logging in" });

    if (authenticatedUser(username, password)) {
        // Store logged-in username in session
        req.session.username = username;
        return res.status(200).json({ message: "User successfully logged in" });
    } else {
        return res.status(401).json({ message: "Invalid Login. Check username and password" });
    }
});

const review_routes = require("./router/auth_users.js").authenticated;
app.use("/", review_routes);  // now /review/:isbn works without JWT/session

// ---------------- JWT AUTH MIDDLEWARE ----------------
app.use("/customer/auth/*", (req, res, next) => {
    if (req.session.authorization) {
        const token = req.session.authorization.token;
        jwt.verify(token, SECRET_KEY, (err, user) => {
            if (err) return res.status(403).json({ message: "User not authenticated" });
            req.user = user;
            next();
        });
    } else {
        return res.status(403).json({ message: "User not logged in" });
    }
});

// ---------------- ROUTES ----------------
app.use("/customer", customer_routes); // protected customer routes
app.use("/", genl_routes); // public routes

const PORT = 5000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
