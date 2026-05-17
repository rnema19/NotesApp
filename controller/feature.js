const { client } = require("../lib/config");
const {getPriorityNotes} = require("../model/notes")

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

async function getOpenApiJson(req, res) {
    try {
        let currentServer = `${req.protocol}://${req.get("host")}`;
        let docsResponse = {
            openapi: "3.0.4",
            info: {
                title: "Notes App API",
                description: "Backend APIs for user authentication, notes CRUD, note sharing, and custom features.",
                version: "1.0.0"
            },
            servers: [
                {
                    url: currentServer,
                    description: "Current server"
                },
                {
                    url: "https://notesapp-ezve.onrender.com",
                    description: "Staging server example"
                }
            ],
            paths: {
                "/register": {
                    post: {
                        summary: "Register new user",
                        responses: {
                            "201": {
                                description: "User registered successfully"
                            }
                        }
                    }
                },
                "/login": {
                    post: {
                        summary: "User login",
                        responses: {
                            "200": {
                                description: "Login successful and JWT returned"
                            },
                            "401": {
                                description: "Invalid email or password"
                            }
                        }
                    }
                },
                "/notes": {
                    get: {
                        summary: "Get all notes for authenticated user",
                        responses: {
                            "200": {
                                description: "List of notes"
                            }
                        }
                    },
                    post: {
                        summary: "Create a new note",
                        responses: {
                            "201": {
                                description: "Created note data"
                            }
                        }
                    }
                },
                "/notes/{id}": {
                    get: {
                        summary: "Get note by id",
                        responses: {
                            "200": {
                                description: "Note data"
                            },
                            "404": {
                                description: "Note not found"
                            }
                        }
                    },
                    put: {
                        summary: "Update note by id",
                        responses: {
                            "200": {
                                description: "Updated note data"
                            }
                        }
                    },
                    delete: {
                        summary: "Delete note by id",
                        responses: {
                            "204": {
                                description: "Note deleted"
                            }
                        }
                    }
                },
                "/notes/{id}/share": {
                    post: {
                        summary: "Share note with another user",
                        responses: {
                            "200": {
                                description: "Note shared successfully"
                            }
                        }
                    }
                },
                "/priority": {
                    get: {
                        summary: "Get top priority notes",
                        responses: {
                            "200": {
                                description: "Priority notes fetched"
                            }
                        }
                    }
                },
                "/about": {
                    get: {
                        summary: "About developer and custom feature",
                        responses: {
                            "200": {
                                description: "About response"
                            }
                        }
                    }
                },
                "/openapi.json": {
                    get: {
                        summary: "Get OpenAPI documentation",
                        responses: {
                            "200": {
                                description: "OpenAPI JSON document",
                                content: {
                                    "application/json": {
                                        schema: {
                                            type: "object"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        };

        return res.status(200).json(docsResponse);
    } catch (error) {
        console.log("Error in getOpenApiJson: ", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error"
        });
    }
}

module.exports = {getTopPriorityNotes,getAboutFeature,getOpenApiJson}
