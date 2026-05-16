const {queryAsync2} = require("../lib/config");

async function getAllNotesForUser(userId) {
    try {
        let q1 = `SELECT id, title, content, created_at, updated_at FROM notes WHERE user_id = $1 ORDER BY created_at DESC`;
        let notes = await queryAsync2(q1, [userId]);
        return notes;
    } catch (error) {
        let errorMessage = "Error in getAllNotesForUser function: " + error.message;
        console.log(errorMessage);
    }
}

async function createNewNote(userId, title, content) {
    try {
        let createNoteQuery = `INSERT INTO notes (user_id, title, content) VALUES ($1, $2, $3) RETURNING id, title, content, created_at, updated_at`;

        let newNote = await queryAsync2(createNoteQuery, [userId, title, content]);
        console.log("New note query result: ", newNote);
        return newNote;
    }
    catch (error) {
        let errorMessage = "Error in createNewNote function: " + error.message;
        console.log(errorMessage);
    }
}

async function getNoteByIdQueryFn(noteId, userId) {
    try{
        let q1 = `SELECT n.id, n.title, n.content, n.created_at, n.updated_at FROM notes n LEFT JOIN note_shares ns ON ns.note_id = n.id AND ns.shared_with_user_id = $2 WHERE n.id = $1 AND (n.user_id = $2 OR ns.shared_with_user_id = $2)`;
        let noteData = await queryAsync2(q1, [noteId, userId]);
        return noteData;
    }
    catch (error) {
        let errorMessage = "Error in getNoteById function: " + error.message;
        console.log(errorMessage);
    }
}

async function deleteNoteById(noteId, userId) {
    try {
        let q1 = "DELETE FROM notes WHERE id = $1 AND user_id = $2 RETURNING id";
        let queryRows = await queryAsync2(q1,[noteId, userId]);
        return queryRows;
    }
    catch (error) {
        console.log("Error in deleteNoteById: ", error);
        
    }
}

async function updateExistingNote(noteId, userId, title, content, is_priority) {
    try{
        let query1 = `UPDATE notes SET title = $1, content = $2, updated_at = NOW(), is_priority = $3 WHERE id = $4 AND user_id = $5 RETURNING id, title, content, created_at, updated_at, is_priority`;
        let updatedNote_res = await queryAsync2(query1,
            [title, content, is_priority, noteId, userId]
        );
        console.log("Updated note query result: ", updatedNote_res);
        return updatedNote_res;
    }
    catch (error) {
        let errorMessage = "Error in updateExistingNote function: " + error.message;
        console.log(errorMessage);
    }
}

async function shareNoteById(noteId, shareWithUserId) {
    try{
        let q1 = `INSERT INTO note_shares (note_id, shared_with_user_id) VALUES ($1, $2) ON CONFLICT (note_id, shared_with_user_id) DO NOTHING`;
        let shareResult = await queryAsync2(q1, [noteId, shareWithUserId]);
        return shareResult;
    }
    catch (error) {
        console.log("Error in shareNote function: ", error);
    }
}

async function getPriorityNotes(userId) {
    try {
        let q1 = `Select title, content from notes
        where user_id=$1 and is_priority=TRUE
        order by created_at desc 
        limit 3`;
        let priority_notes = await queryAsync2(q1,[userId]);

        return priority_notes.rows;
    }
    catch (error) {
        console.log("Error inside getPriorityNotes: ", error);
        
    }
}

module.exports = {
    createNewNote,
    updateExistingNote,
    getAllNotesForUser,
    getNoteByIdQueryFn,
    deleteNoteById,
    shareNoteById,
    getPriorityNotes
};
