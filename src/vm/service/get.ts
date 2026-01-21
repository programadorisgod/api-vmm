import { spawn } from "node:child_process";
import { VM } from "../interface/vm";
import { getVm } from "../utils/get";

export class GetVMService {
  execute(name: string): Promise<VM | string> {
    return new Promise((resolve, reject) => {
      const cmd = spawn(
        `
       vm=$(virsh dominfo ${name})
       mac=$(virsh domiflist ${name} | grep network | awk '{print $5}')
       ip=$(arp -n | grep "$mac" | awk '{print $1}')
       echo "$vm"
       echo "mac: $mac"
       echo "ip: $ip"
        `,
        { shell: true },
      );

      let output = "";
      cmd.stdout.on("data", (data) => {
        output += data.toString();
      });

      cmd.stderr.on("data", (data) => {
        console.error(`Error: ${data}`);
        reject(data.toString());
      });

      cmd.on("close", (code) => {
        console.log(`Process exited with code ${code}`);
        if (code !== 0) {
          reject(`Process exited with code ${code}`);
          return;
        }

        const info = getVm(output);

        resolve(info);
      });
    });
  }
}
