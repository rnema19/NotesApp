const { client } = require("../lib/config");
const { createJwt, hashPassword, comparePassword } = require("../lib/middleware");

function normalizeEmail(emailValue) {
    return (emailValue || "").trim().toLowerCase();
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function postRegister(req, res) {
    try {
        let email = normalizeEmail(req.body.email || req.body.email_id);
        let password = req.body.password;

        if (!email || !password) {
            return res.status(400).json({
                status: false,
                message: "Email and password are required"
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                status: false,
                message: "Invalid email format"
            });
        }

        let existingUser = await client.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );
        let user_id = existingUser.id;

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                status: false,
                message: "User already exists"
            });
        }

        let passwordHash = hashPassword(password);
        let insertUserQuery = await client.query(
            "INSERT INTO users (email, password_hash) VALUES ($1, $2)",
            [email, passwordHash]
        );
        console.log("Insert user query: ", insertUserQuery);

        // let jwtToken = createJwt({ user_id: user_id, email_id: email });

        return res.status(201).json({
            status: true,
            message: "User registered successfully!",
        });
    } catch (error) {
        console.log("Error in postRegister function: ", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error"
        });
    }
}

async function postLogin(req, res) {
    try {
        let email = normalizeEmail(req.body.email || req.body.email_id);
        let password = req.body.password;

        if (!email || !password) {
            return res.status(401).json({
                status: false,
                message: "Invalid email or password"
            });
        }

        let userData = await client.query(
            "SELECT id, email, password_hash FROM users WHERE email = $1",
            [email]
        );

        if (userData.rows.length === 0) {
            return res.status(401).json({
                status: false,
                message: "Invalid email or password"
            });
        }

        let user = userData.rows[0];
        let isPasswordValid = comparePassword(password, user.password_hash);

        if (!isPasswordValid) {
            return res.status(401).json({
                status: false,
                message: "Invalid email or password"
            });
        }

        let token = createJwt(user);
        if (!token) {
            return res.status(500).json({
                status: false,
                message: "Unable to create access token"
            });
        }

        return res.status(200).json({
            status: true,
            message: "Login successful!",
            access_token: token
        });
    } catch (error) {
        console.log("Error in postLogin function: ", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error"
        });
    }
}

module.exports = {
    postRegister,
    postLogin
};
