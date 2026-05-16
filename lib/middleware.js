const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const dotenv = require('dotenv');
dotenv.config()

const jwtSecret = process.env.JWT_SECRET;
let tokenExpiryTime = 12 * 60 * 60;

function createJwt(userData) {
    try {
        let user_id = userData?.user_id || userData?.id || null;
        let email_id = userData?.email_id || userData?.email || null;

        if (!email_id) {
            return null;
        }

        let jwtToken = jwt.sign(
            { user_id: user_id, email_id: email_id },
            jwtSecret,
            { expiresIn: tokenExpiryTime }
        );
        console.log("jwtToken: ", jwtToken);
        
        return jwtToken;
    } catch (error) {
        console.log("Error in createJwt: ", error);
        return null;
    }
}

function verifyJwt(token) {
    try {
        if (!token || token.length === 0) {
            return null;
        }
        let jwtToken = jwt.verify(token, jwtSecret);
        console.log("jwtToken: ", jwtToken);
        
        return jwtToken;
    } catch (error) {
        return null;
    }
}

function authenticateUser(req, res, next) {
    try {
        let authorizationHeader = req.headers.authorization || "";
        let parts = authorizationHeader.split(" ");
        let token = parts.length === 2 ? parts[1] : null;

        if (!token) {
            return res.status(401).json({
                status: false,
                message: "Unauthorized"
            });
        }

        let decoded = verifyJwt(token);
        if (!decoded) {
            return res.status(401).json({
                status: false,
                message: "Unauthorized"
            });
        }

        req.user = decoded;
        next();
    } catch (error) {
        console.log("Error in authenticateUser: ", error);
        return res.status(401).json({
            status: false,
            message: "Unauthorized"
        });
    }
}

function hashPassword(password) {
    let salt = crypto.randomBytes(16).toString("hex");
    let hashedPassword = crypto.scryptSync(password, salt, 64).toString("hex");
    return `${salt}:${hashedPassword}`;
}

function comparePassword(password, savedHash) {
    try {
        let [salt, savedValue] = (savedHash || "").split(":");
        if (!salt || !savedValue) {
            return false;
        }

        let hashedBuffer = crypto.scryptSync(password, salt, 64);
        let savedBuffer = Buffer.from(savedValue, "hex");

        if (hashedBuffer.length !== savedBuffer.length) {
            return false;
        }

        return crypto.timingSafeEqual(hashedBuffer, savedBuffer);
    } catch (error) {
        return false;
    }
}

module.exports = {
    createJwt,
    verifyJwt,
    authenticateUser,
    hashPassword,
    comparePassword
};
