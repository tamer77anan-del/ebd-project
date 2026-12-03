import express from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  handleGetAll,
  handleGetOne,
  handleCreate,
  handleUpdate,
  handleDelete,
  handleAddOwner,
  handleRemoveOwner,
} from "../controllers/chaletController.js";

const router = express.Router();

router.get("/", handleGetAll);
router.get("/:id", handleGetOne);
router.post("/", requireAuth, handleCreate);
router.put("/:id", requireAuth, handleUpdate);
router.delete("/:id", requireAuth, handleDelete);
router.post("/:id/owners", requireAuth, handleAddOwner);
router.delete("/:id/owners/:userId", requireAuth, handleRemoveOwner);

export default router;
