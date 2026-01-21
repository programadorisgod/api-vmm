import { Router } from "express";
import { VMController } from "../controller/vm";

const router = Router();
const BASE_PATH = "/api/v1";

const vmController = new VMController();

router.get(`${BASE_PATH}/vms`, vmController.getAllVMs);

router.get(`${BASE_PATH}/vms/:id`, vmController.getVM);

router.put(`${BASE_PATH}/vms/:id/status`, vmController.changeVMStatus);

router.post(`${BASE_PATH}/vms`, vmController.createVM);

router.get(`${BASE_PATH}/health`, vmController.health);

router.get(`${BASE_PATH}/system/info`, vmController.systemInfo);

export default router;
