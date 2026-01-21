import { randomUUID } from "node:crypto";
import { VM } from "../interface/vm";
import { spawn } from "node:child_process";

export class CreateVMService {
  execute(data: Omit<VM, "vmstate" | "ip" | "uuid">) {
    const { cpus, memory, name, ostype, storage } = data;
    const storageInGB = Math.ceil(Number(storage) / 1024);
    return new Promise<VM>((resolve, reject) => {
      const command = spawn(
        `
          OUT_ISO="/vm/iso/debian-13.1.0-amd64-netinst-custom.iso"
          storage_path="/vm/storage"

          virt-install \
          --name "${name}" \
          --ram "${memory}" \
          --vcpus "${cpus}" \
          --cpu host \
          --disk path="$storage_path/${name}.qcow2",format=qcow2,size="${storageInGB}" \
          --cdrom "$OUT_ISO" \
          --network network=default \
          --graphics none \
          --console pty,target_type=serial \
          --os-variant "${ostype}" \
          --boot cdrom,hd \
          --noautoconsole \
          --noreboot
                `,
        { shell: true },
      );
      let output = "";

      command.stdout.on("data", (data) => {
        output += data.toString();
      });
      command.stderr.on("data", (data) => {
        console.error(`Error: ${data}`);
        reject(data.toString());
      });
      command.on("close", (code) => {
        console.log(`Process exited with code ${code}`);
        if (code !== 0) {
          reject(`Process exited with code ${code}`);
          return;
        }

        const vm: VM = {
          uuid: randomUUID(),
          name,
          ostype,
          memory,
          cpus,
          storage: (Number(storage) / 1000).toFixed(2) + " GB",
          vmstate: "shut off",
          ip: "",
        };
        resolve(vm);
      });
    });
  }
}
