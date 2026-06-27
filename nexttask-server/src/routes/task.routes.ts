import { Router } from "express";
import * as taskController from "../controllers/task.controller";
import { validateObjectId } from "../middleware/validateObjectId";
import { validateCreateTask, validateUpdateTask } from "../validators/task.validator";

import { protect } from "../middleware/auth";

const router = Router();

// Secure all endpoints below this line
router.use(protect);

// Stats must be registered before /:id to avoid route conflict
router.get("/stats", taskController.getTaskStats);

router.get("/", taskController.getAllTasks);
router.get("/:id", validateObjectId, taskController.getTaskById);
router.post("/", validateCreateTask, taskController.createTask);
router.put("/:id", validateObjectId, validateUpdateTask, taskController.updateTask);
router.delete("/:id", validateObjectId, taskController.deleteTask);

export default router;
