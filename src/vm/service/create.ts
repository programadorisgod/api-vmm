import { VM } from "../interface/vm";
import { spawn } from "node:child_process";

export class CreateVMService {
  execute(data: Omit<VM, "vmstate" | "ip" | "uuid">) {
    const { cpus, memory, name, ostype, storage } = data;
    return new Promise<VM>((resolve, reject) => {
      const command = spawn(
        `
        parent_folder="/vm"
        nic="enp2s0"
        OUT_ISO="/vm/iso/debian-13.1.0-amd64-netinst-custom.iso"
        # Crear la VM
        VBoxManage createvm --name "${name}" --ostype ${ostype} --basefolder "$parent_folder" --register
        # Configuración básica de arranque y hardware
        VBoxManage modifyvm "${name}" \
          --firmware bios \
          --boot1 dvd --boot2 disk --boot3 none --boot4 none \
          --memory "${memory}" \
          --cpus "${cpus}" \
          --audio-driver none \
          --graphicscontroller vmsvga \
          --vram 16
        # Crear disco virtual
        VBoxManage createhd --filename "$parent_folder/${name}/${name}.vdi" --size ${storage} --variant Standard 2>&1
        # Crear y asociar el controlador SATA
        VBoxManage storagectl "${name}" --name "SATA Controller" --add sata --controller IntelAhci
        VBoxManage storageattach "${name}" \
          --storagectl "SATA Controller" \
          --port 0 --device 0 \
          --type hdd \
          --medium "$parent_folder/${name}/${name}.vdi" \
          --nonrotational on --hotpluggable on
        # Crear y asociar el controlador IDE para el ISO
        VBoxManage storagectl "${name}" --name "IDE Controller" --add ide
        VBoxManage storageattach "${name}" \
          --storagectl "IDE Controller" \
          --port 0 --device 0 \
          --type dvddrive \
          --medium "$OUT_ISO"
        # Configurar red en modo puente
        VBoxManage modifyvm "${name}" \
          --nic1 bridged \
          --bridgeadapter1 "$nic" \
          --nicpromisc1 allow-all
        vm_uuid=$(VBoxManage showvminfo "${name}" --machinereadable | grep '^UUID=' | cut -d'"' -f2)

        echo "UUID:$vm_uuid"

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

        const uuidMatch = output.match(/UUID:(.*)/);
        if (!uuidMatch) {
          reject("Failed to retrieve VM UUID");
          return;
        }

        const vm: VM = {
          uuid: uuidMatch[1].trim(),
          name,
          ostype,
          memory,
          cpus,
          storage: (Number(storage) / 1000).toFixed(2) + " GB",
          vmstate: "powered off",
          ip: "",
        };
        resolve(vm);
      });
    });
  }
}
