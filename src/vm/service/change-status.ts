import { changeVMStatus } from "../types/vm-status";
import { spawn } from "node:child_process";

export class ChangeStatusVMService {
  execute(id: string, status: changeVMStatus): Promise<string> {
    const commandMap = new Map<changeVMStatus, (id: string) => string>([
      ["start", (id) => `VBoxManage startvm "${id}" --type headless`],
      ["power off", (id) => `VBoxManage controlvm "${id}" poweroff`],
      ["pause", (id) => `VBoxManage controlvm "${id}" pause`],
      ["resume", (id) => `VBoxManage controlvm "${id}" resume`],
      [
        "delete",
        (id) => `

        VBoxManage controlvm "${id}" poweroff || true;
        VBoxManage unregistervm "${id}" --delete

        `,
      ],
      [
        "stop all",
        () => `
          for vm in $(VBoxManage list runningvms | awk '{print $1}' | tr -d '"'); do
            VBoxManage controlvm "$vm" poweroff || true;
          done
        `,
      ],
      [
        "delete all",
        () => `
          for vm in $(VBoxManage list vms | awk '{print $1}' | tr -d '"'); do
            VBoxManage unregistervm "$vm" --delete;
          done
        `,
      ],
      [
        "start all",
        () => `
               for vm in $(VBoxManage list vms | awk '{print $1}' | tr -d '"'); do
                 VBoxManage startvm "$vm" --type headless || true;
               done
             `,
      ],
    ]);

    return new Promise((resolve, reject) => {
      if (!commandMap.has(status)) return reject("Invalid status");

      const commandFunc = commandMap.get(status)!;
      const command = commandFunc(id);

      const cmd = spawn(command, { shell: true });

      let stdout = "";
      let stderr = "";

      cmd.stdout.on("data", (data: Buffer) => {
        stdout += data.toString();
      });

      cmd.stderr.on("data", (data: Buffer) => {
        stderr += data.toString();
      });

      cmd.on("close", (code: number) => {
        console.log(`Process exited with code ${code}`);
        if (code !== 0) {
          return reject(stderr || `Process exited with code ${code}`);
        }
        // Puedes devolver stdout, stderr, o un mensaje personalizado
        resolve(stdout.trim() || "Success");
      });
    });
  }
}
