import type { Request, Response } from "express";
import { GetVMService } from "../service/get";
import { GetAllVMService } from "../service/get-all";
import { ChangeStatusVMService } from "../service/change-status";
import { changeVMStatus } from "../types/vm-status";
import { CreateVMService } from "../service/create";
import { VM } from "../interface/vm";
import { HealthService } from "../service/healt";
import { SystemService } from "../service/get-system-info";

export class VMController {
  private getVMService: GetVMService;
  private getAllVMService: GetAllVMService;
  private changeVMStatusService: ChangeStatusVMService;
  private CreateVMService: CreateVMService;
  private healthService: HealthService;
  private systemInfoService: SystemService;

  constructor() {
    this.getVMService = new GetVMService();
    this.getAllVMService = new GetAllVMService();
    this.changeVMStatusService = new ChangeStatusVMService();
    this.CreateVMService = new CreateVMService();
    this.healthService = new HealthService();
    this.systemInfoService = new SystemService();
  }

  createVM = async (req: Request, res: Response) => {
    const vmData = req.body as unknown as VM;
    if (
      !vmData.name ||
      !vmData.ostype ||
      !vmData.cpus ||
      !vmData.memory ||
      !vmData.storage
    ) {
      return res.status(400).json({ error: "Missing required VM data" });
    }

    const vmResult = await this.CreateVMService.execute(vmData);

    return res.status(201).json({ vm: vmResult });
  };

  getVM = async (req: Request, res: Response) => {
    const { id } = req.params as unknown as { id: string };

    if (!id) {
      return res.status(400).json({ error: "VM ID is required" });
    }

    const vmResult = await this.getVMService.execute(id);

    return res.status(200).json({ vm: vmResult });
  };
  getAllVMs = async (req: Request, res: Response) => {
    const vmsResult = await this.getAllVMService.execute();

    return res.status(200).json({ vms: vmsResult });
  };

  changeVMStatus = async (req: Request, res: Response) => {
    const { id } = req.params as unknown as { id: string };
    const { status } = req.body as unknown as { status: changeVMStatus };

    if (!id) {
      return res.status(400).json({ error: "VM ID is required" });
    }

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    const vmResult = await this.changeVMStatusService.execute(id, status);

    return res.status(200).json({ vm: vmResult });
  };

  health = async (req: Request, res: Response) => {
    const healthStatus = await this.healthService.execute();

    return res.status(200).json({ status: healthStatus });
  };

  systemInfo = async (req: Request, res: Response) => {
    const systemInfo = await this.systemInfoService.getSystemInfo();
    return res.status(200).json({ system: systemInfo });
  };
}
