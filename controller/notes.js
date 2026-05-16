const { client } = require("../lib/config");
const {getAllNotesForUser,createNewNote,getNoteByIdQueryFn,
deleteNoteById,updateExistingNote, getPriorityNotes,shareNoteById} = require("../model/notes")
require("dotenv").config();

async function getUserIdFromJwt(req) {
    let tokenUserId = Number(req?.user?.user_id);
    if (tokenUserId) {
        return tokenUserId;
    }

    let emailId = (req?.user?.email_id || "").trim().toLowerCase();
    if (!emailId) {
        return null;
    }

    let userData = await client.query(
        "SELECT id FROM users WHERE email = $1",
        [emailId]
    );

    if (userData.rows.length === 0) {
        return null;
    }

    return userData.rows[0].id;
}

async function getAllNotes(req, res) {
    try {
        let userId = await getUserIdFromJwt(req);
        if (!userId) {
            return res.status(401).json({
                status: false,
                message: "Unauthorized"
            });
        }

        let notes = await getAllNotesForUser(userId);

        if (notes.rows.length === 0) {
            return res.status(200).json({
                status: true,
                message: "No notes found",
                data: []
            });
        }

        return res.status(200).json({
            status: true,
            message: "Notes found",
            data: notes.rows
        });
    } 
    catch (error) {
        console.log("Error in getAllNotes function: ", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error"
        });
    }
}

async function getNoteById(req, res) {
    try {
        let noteId = Number(req.params.id);
        let userId = await getUserIdFromJwt(req);
        if (!userId) {
            return res.status(401).json({
                status: false,
                message: "Unauthorized"
            });
        }

        if (!noteId) {
            return res.status(400).json({
                status: false,
                message: "Invalid note id"
            });
        }

        let noteData = await getNoteByIdQueryFn(noteId, userId);

        if (noteData.rows.length === 0) {
            return res.status(404).json({
                status: false,
                message: "Note not found"
            });
        }

        return res.status(200).json(noteData.rows[0]);
    } catch (error) {
        console.log("Error in getNoteById function: ", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error"
        });
    }
}

async function createNote(req, res) {
    try {
        let userId = await getUserIdFromJwt(req);
        if (!userId) {
            return res.status(401).json({
                status: false,
                message: "Unauthorized"
            });
        }
        let title = (req.body.title || "").trim();
        let content = (req.body.content || "").trim();

        if (!title || !content) {
            return res.status(400).json({
                status: false,
                message: "Title and content are required"
            });
        }

        let newNote = await createNewNote(userId, title, content);

        return res.status(201).json(newNote.rows[0]);
    }
    catch (error) {
        console.log("Error in createNote function: ", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error"
        });
    }
}

async function updateNote(req, res) {
    try {
        let noteId = Number(req.params.id);
        let userId = await getUserIdFromJwt(req);
        if (!userId) {
            return res.status(401).json({
                status: false,
                message: "Unauthorized"
            });
        }
        let title = (req.body.title || "").trim();
        let content = (req.body.content || "").trim();
        let priority = req.body.is_priority || false;

        if (!noteId) {
            return res.status(400).json({
                status: false,
                message: "Invalid note id"
            });
        }

        if (!title || !content) {
            return res.status(400).json({
                status: false,
                message: "Title and content are required"
            });
        }

        let updatedNote = await updateExistingNote(noteId, userId, title, content, priority);

        if (updatedNote.rows.length === 0) {
            return res.status(404).json({
                status: false,
                message: "Note not found"
            });
        }

        return res.status(200).json(updatedNote.rows[0]);
    } catch (error) {
        console.log("Error in updateNote function: ", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error"
        });
    }
}

async function deleteNote(req, res) {
    try {
        let noteId = Number(req.params.id);
        let userId = await getUserIdFromJwt(req);
        if (!userId) {
            return res.status(401).json({
                status: false,
                message: "Unauthorized"
            });
        }

        if (!noteId) {
            return res.status(400).json({
                status: false,
                message: "Invalid note id"
            });
        }

        let deletedNote = await deleteNoteById(noteId,userId);
        console.log("deletedNote: ", deletedNote);
        

        if (deletedNote.rows.length === 0) {
            return res.status(404).json({
                status: false,
                message: "Note not found"
            });
        }

        return res.status(204).json({
            status: true,
            message: "Note deleted!"
        });
    } catch (error) {
        console.log("Error in deleteNote function: ", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error"
        });
    }
}

async function shareNote(req, res) {
    try {
        let noteId = Number(req.params.id);
        let userId = await getUserIdFromJwt(req);
        if (!userId) {
            return res.status(401).json({
                status: false,
                message: "Unauthorized"
            });
        }
        let shareWithEmail = (req.body.share_with_email || "").trim().toLowerCase();

        if (!noteId) {
            return res.status(400).json({
                status: false,
                message: "Invalid note id"
            });
        }

        if (!shareWithEmail) {
            return res.status(400).json({
                status: false,
                message: "share_with_email is required"
            });
        }

        let noteData = await client.query(
            "SELECT id FROM notes WHERE id = $1 AND user_id = $2",
            [noteId, userId]
        );

        if (noteData.rows.length === 0) {
            return res.status(404).json({
                status: false,
                message: "Note not found"
            });
        }

        let shareWithUser = await client.query(
            "SELECT id FROM users WHERE email = $1",
            [shareWithEmail]
        );

        if (shareWithUser.rows.length === 0) {
            return res.status(404).json({
                status: false,
                message: "User not found"
            });
        }

        let shareWithUserId = shareWithUser.rows[0].id;
        if (shareWithUserId === userId) {
            return res.status(400).json({
                status: false,
                message: "You already own this note"
            });
        }

        let sharedNoteRows = await shareNoteById(noteId,shareWithUserId);
        console.log("sharedNoteRows: ", sharedNoteRows);

        return res.status(200).json({
            status: true,
            message: "Note shared successfully"
        });
    } catch (error) {
        console.log("Error in shareNote function: ", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error"
        });
    }
}

async function getTopPriorityNotes(req,res) {
    try {
        let userId = await getUserIdFromJwt(req);
        if (!userId) {
            return res.status(401).json({
                status: false,
                message: "Unauthorized"
            });
        }

        let priorityNotes = await getPriorityNotes(userId);

        return res.status(200).json({
            status: true,
            message: "Priority notes fetched successfully",
            data: priorityNotes
        });
    }
    catch (error) {
        console.log("Error in getTopPriorityNotes: ", getTopPriorityNotes);
    }
}

async function getAboutFeature(req,res) {
    try{
        return res.status(200).json({
            status: true,
            name: process.env.name,
            email: process.env.email,
            my_features: {
                "Priority Notes": "Allows users to create list some of their top 3 important notes to be done in order of their creation.",
            }
        });
    }
    catch (error) {
        console.log("Error in getAboutFeature: ", error);
    }
}

module.exports = {
    getAllNotes,
    getNoteById,
    createNote,
    updateNote,
    deleteNote,
    shareNote,
    getTopPriorityNotes,
    getAboutFeature
};
