import express from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  handleGetForChalet,
  handleBookFamily,
  handleCancelFamily,
} from "../controllers/bookingController.js";

const router = express.Router();

router.get("/chalet/:chaletId", requireAuth, handleGetForChalet);
router.post("/", requireAuth, handleBookFamily);
router.delete("/:id", requireAuth, handleCancelFamily);

export default router;
