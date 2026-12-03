import express from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  handleGetForChalet,
  handleCreate,
  handleUpdate,
  handleDelete,
  handleDashboard,
} from "../controllers/expenseController.js";

const router = express.Router();

router.get("/chalet/:chaletId", requireAuth, handleGetForChalet);
router.get("/dashboard/:chaletId", requireAuth, handleDashboard);
router.post("/", requireAuth, handleCreate);
router.put("/:id", requireAuth, handleUpdate);
router.delete("/:id", requireAuth, handleDelete);

export default router;
