import { VM } from "../interface/vm";
import { spawn } from "node:child_process";
import { getAllVMs } from "../utils/get-all";

export class GetAllVMService {
  execute(): Promise<VM[]> {
    return new Promise((resolve, reject) => {
      const cmd = spawn(
        `
        for vm in $(virsh list --all | awk 'NR>2 {print $2}');
        do
                    info=$(virsh dominfo "$vm")
                    mac=$(virsh domiflist "$vm" | grep network | awk '{print $5}')
                    ip=$(arp -n | grep "$mac" | awk '{print $1}')
                    echo "$info"
                    echo "mac: $mac"
                    echo "ip: $ip"
        done
        `,
        {
          shell: true,
        },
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
        if (code !== 0) {
          reject(`Process exited with code ${code}`);
          return;
        }

        const vms = getAllVMs(output);
        resolve(vms);
      });
    });
  }
}
