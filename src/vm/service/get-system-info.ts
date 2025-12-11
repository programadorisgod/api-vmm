import os from "node:os";
import { getDiskInfo } from "node-disk-info";
interface SystemInfo {
  cpus: number;
  totalMemory: number;
  totalStorage: number;
}

export class SystemService {
  async getSystemInfo(): Promise<
    SystemInfo | { error: string; success: false }
  > {
    const cpus = os.cpus().length;

    const totalMemory = Math.ceil(os.totalmem() / 1024 ** 3);

    let totalStorage = 0;

    try {
      const disks = await getDiskInfo();

      for (const disk of disks) {
        totalStorage += Number(disk.blocks);
      }
    } catch (error) {
      console.error("Error getting total storage:", error);
      return {
        error: "Error getting total storage",
        success: false,
      };
    }

    return {
      cpus,
      totalMemory: totalMemory,
      totalStorage: Math.ceil(totalStorage / 1024),
    };
  }
}
