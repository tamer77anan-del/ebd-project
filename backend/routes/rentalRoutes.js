import express from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  handleGetMine,
  handleRequest,
  handleAnswer,
  handleCancel,
} from "../controllers/rentalController.js";

const router = express.Router();

router.get("/mine", requireAuth, handleGetMine);
router.post("/", requireAuth, handleRequest);
router.put("/:id", requireAuth, handleAnswer);
router.delete("/:id", requireAuth, handleCancel);

export default router;
