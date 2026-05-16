const express = require("express");
const {
    getAllNotes,
    getNoteById,
    createNote,
    updateNote,
    deleteNote,
    shareNote,
    getTopPriorityNotes,
    getAboutFeature
} = require("../controller/notes");
const { authenticateUser } = require("../lib/middleware");

const router = express.Router();

router.get("/notes", authenticateUser, getAllNotes);
router.get("/notes/:id", authenticateUser, getNoteById);
router.post("/notes", authenticateUser, createNote);
router.put("/notes/:id", authenticateUser, updateNote);
router.delete("/notes/:id", authenticateUser, deleteNote);
router.post("/notes/:id/share", authenticateUser, shareNote);
router.get("/priority", authenticateUser, getTopPriorityNotes);
router.get("/about", getAboutFeature);

module.exports = router;
