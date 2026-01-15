import Note from "../models/notes.schema.js";
import { logger } from "../lib/logger.js";
import {
  sendSuccessResponse,
  sendErrorResponse,
} from "../lib/responseHelper.js";

// Controller to create a new note
export const createNote = async (req, res) => {
  try {
    const { title, content, tags } = req.body;

    const newNote = await Note.create({
      title,
      content,
      tags,
    });
    logger.info(`Note created: ${newNote._id}`);
    sendSuccessResponse(res, newNote, "Note created successfully", 201);
  } catch (error) {
    logger.error(`Error creating note: ${error.message}`);
    sendErrorResponse(res, "Failed to create note", 500, error.message);
  }
};

// Controller to get all notes
export const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({});
    sendSuccessResponse(res, notes, "Notes retrieved successfully");
  } catch (error) {
    logger.error(`Error retrieving notes: ${error.message}`);
    sendErrorResponse(res, "Failed to retrieve notes", 500, error.message);
  }
};

// Controller to get a note by ID
// example: /api/notes/:id
export const getNoteById = async (req, res) => {
  try {
    const { id } = req.params;
    const note = await Note.findById(id);
    if (!note) {
      logger.warn(`Note not found: ${id}`);
      return sendErrorResponse(res, "Note not found", 404);
    }
    sendSuccessResponse(res, note, "Note retrieved successfully");
  } catch (error) {
    logger.error(`Error retrieving note: ${error.message}`);
    sendErrorResponse(res, "Failed to retrieve note", 500, error.message);
  }
};

// Controller to update a note by ID
// example: /api/notes/:id
export const updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, tags } = req.body;
    const updatedNote = await Note.findByIdAndUpdate(
      id,
      { title, content, tags },
      { new: true }
    );
    if (!updatedNote) {
      logger.warn(`Note not found for update: ${id}`);
      return sendErrorResponse(res, "Note not found", 404);
    }
    logger.info(`Note updated: ${id}`);
    sendSuccessResponse(res, updatedNote, "Note updated successfully");
  } catch (error) {
    logger.error(`Error updating note: ${error.message}`);
    sendErrorResponse(res, "Failed to update note", 500, error.message);
  }
};

// Controller to delete a note by ID
// example: /api/notes/:id
export const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedNote = await Note.findByIdAndDelete(id);
    if (!deletedNote) {
      logger.warn(`Note not found for deletion: ${id}`);
      return sendErrorResponse(res, "Note not found", 404);
    }
    logger.info(`Note deleted: ${id}`);
    sendSuccessResponse(res, deletedNote, "Note deleted successfully");
  } catch (error) {
    logger.error(`Error deleting note: ${error.message}`);
    sendErrorResponse(res, "Failed to delete note", 500, error.message);
  }
};
