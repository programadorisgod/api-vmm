import { changeVMStatus } from "../types/vm-status";
import { spawn } from "node:child_process";

export class ChangeStatusVMService {
  execute(name: string, status: changeVMStatus): Promise<string> {
    const commandMap = new Map<changeVMStatus, (name: string) => string>([
      ["start", (name) => `virsh start  "${name}"`],
      ["shutdown", (name) => `virsh shutdown "${name}"`],
      ["suspend", (name) => `virsh suspend "${name}"`],
      ["resume", (name) => `virsh resume "${name}" `],
      [
        "destroy",
        (name) => `
         virsh destroy "${name}"
         virsh undefine "${name}"  --remove-all-storage
        `,
      ],
      [
        "stop all",
        () => `
           for vm in $(virsh list --all | awk 'NR>2 {print $2}'); do
            virsh shutdown  "$vm" || true;
          done
        `,
      ],
      [
        "delete all",
        () => `
          for vm in $(virsh list --all | awk 'NR>2 {print $2}'); do
            virsh destroy "$vm"
            virsh undefine "$vm" --remove-all-storage
          done
        `,
      ],
      [
        "start all",
        () => `
               for vm in $(virsh list --all | awk 'NR>2 {print $2}'); do
                  virsh start "$vm" || true;
               done
             `,
      ],
    ]);

    return new Promise((resolve, reject) => {
      if (!commandMap.has(status)) return reject("Invalid status");

      const commandFunc = commandMap.get(status)!;
      const command = commandFunc(name);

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
        resolve(stdout.trim() || "Success");
      });
    });
  }
}
