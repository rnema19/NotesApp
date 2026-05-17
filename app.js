const express = require("express");
const userRoutes = require("./routes/user");
const notesRoutes = require("./routes/notes");
const featureRoutes = require("./routes/featureRoutes");
const { connectDB } = require("./lib/config");
const { initializeDatabase } = require("./lib/index");

const app = express();

app.use(express.json());
app.use(userRoutes);
app.use(notesRoutes);
app.use(featureRoutes);

app.get("/", (req, res) => {
    return res.status(200).json({
        status: true,
        message: "Notes backend server is running"
    });
});

const port = process.env.PORT || 3500;

async function startServer() {
    try {
        await connectDB();
        await initializeDatabase();

        app.listen(port, () => {
            console.log(`Serving on PORT: ${port}!!!`);
        });
    } catch (error) {
        console.log("Error while starting server: ", error);
        process.exit(1);
    }
}

startServer();
