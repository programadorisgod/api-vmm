import { spawn } from "node:child_process";
import { VM } from "../interface/vm";
import { getVm } from "../utils/get";

export class GetVMService {
  execute(id: string): Promise<VM | string> {
    return new Promise((resolve, reject) => {
      const cmd = spawn(
        `
        vm=$(VBoxManage showvminfo "${id}" --machinereadable )

        echo "$vm" |  grep -E '^(name|ostype|memory|cpus|UUID)|^VMState="'

        disk_path=$(echo "$vm" | grep '^"SATA Controller-0-0"=' | cut -d"=" -f2 | tr -d '"' )
        echo "storage_path=$disk_path"

        disk_size=$(VBoxManage showhdinfo "$disk_path" | grep Capacity | cut -d":" -f2 | tr -d '"' | awk '{print $1}')

        echo "storage=$disk_size"

        vm_id=$(echo "$vm" | grep '^UUID=' | cut -d'"' -f2 )

        echo "id $vm_id"

        vm_mac=$(VBoxManage showvminfo "$vm_id" --machinereadable | grep macaddress1 | cut -d'"' -f2 | fold -w2 | paste -sd: | tr '[:upper:]' '[:lower:]')

        vm_ip=$(sudo arp-scan --interface=enp2s0 --localnet | grep "$vm_mac" | awk '{print $1}')

        echo "ip=$vm_ip"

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
