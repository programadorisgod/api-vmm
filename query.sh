     echo "-------------INFO VM-----------------"

 for vm in $(VBoxManage list vms | awk '{print $2}' | tr -d "{}" ); do
     echo "------------------------------"
     VBoxManage showvminfo $vm --machinereadable | grep -E '^(name|ostype|memory|cpus|UUID)|^VMState=""|^"SATA Controller-0-0"='
     echo "------------------------------"

 done




echo "-------------INFO VM-----------------"
for vm in $(VBoxManage list vms | awk '{print $2}' | tr -d "{}" );
do
    echo "------------------------------"
    info=$(VBoxManage showvminfo "$vm" --machinereadable | grep -E '^(name|ostype|memory|cpus|UUID)|^VMState=""|^"SATA Controller-0-0"=')
    echo "$info"

    disk_path=$(echo "$info" | grep '^"SATA Controller-0-0"=' | cut -d"=" -f2 | tr -d '"' )

    disk_size=$(VBoxManage showhdinfo "$disk_path" | grep Capacity | cut -d":" -f2 | tr -d '"' | awk '{print $1}')
    echo "$disk_size"
    echo "------------------------------"
done

# GET ALL

for vm in $(VBoxManage list vms | awk '{print $2}' | tr -d "{}" );
do
    info=$(VBoxManage showvminfo "$vm" --machinereadable )

    echo "$info" |  grep -E '^(name|ostype|memory|cpus|UUID)|^VMState="'

    disk_path=$(echo "$info" | grep '^"SATA Controller-0-0"=' | cut -d"=" -f2 | tr -d '"' )

    disk_size=$(VBoxManage showhdinfo "$disk_path" | grep Capacity | cut -d":" -f2 | tr -d '"' | awk '{print $1}')

    echo "storage=$disk_size"

    vm_id=$(echo "$info" | grep '^UUID=' | cut -d'"' -f2 )
    echo "id $vm_id"

    vm_mac=$(VBoxManage showvminfo "$vm_id" --machinereadable | grep macaddress1 | cut -d'"' -f2 | fold -w2 | paste -sd: | tr '[:upper:]' '[:lower:]')

    vm_ip=$(sudo arp-scan --interface=enp2s0 --localnet | grep "$vm_mac" | awk '{print $1}')

    echo "ip=$vm_ip"
done



# GET

    vm=$(VBoxManage showvminfo 8088aae8-698d-4b99-864e-c9373b40b476 --machinereadable )

    echo "$vm" |  grep -E '^(name|ostype|memory|cpus|UUID)|^VMState="'

    disk_path=$(echo "$vm" | grep '^"SATA Controller-0-0"=' | cut -d"=" -f2 | tr -d '"' )

    disk_size=$(VBoxManage showhdinfo "$disk_path" | grep Capacity | cut -d":" -f2 | tr -d '"' | awk '{print $1}')
    echo "storage=$disk_size"

     vm_id=$(echo "$vm" | grep '^UUID=' | cut -d'"' -f2 )
     echo "id $vm_id"

     vm_mac=$(VBoxManage showvminfo "$vm_id" --machinereadable | grep macaddress1 | cut -d'"' -f2 | fold -w2 | paste -sd: | tr '[:upper:]' '[:lower:]')

     vm_ip=$(sudo arp-scan --interface=enp2s0 --localnet | grep "$vm_mac" | awk '{print $1}')

     echo "ip=$vm_ip"


#change estatus

# apagar forzadamente
VBoxManage controlvm "k8s-master" poweroff

#pausar
VBoxManage controlvm k8s-master pause

# eliminar
VBoxManage unregistervm "$vm" --delete

# apagar todo
for vm in $(VBoxManage list runningvms | awk '{print $1}' | tr -d '""'); do
VBoxManage controlvm "$vm" poweroff || true;
done

# eliminar todo
for vm in $(VBoxManage list vms | awk '{print $1}' | tr -d '"'); do
    VBoxManage unregistervm "$vm" --delete
done


# create vm
OUT_ISO="/vm/iso/debian-13.1.0-amd64-netinst-custom.iso"

VBoxManage createvm --name "tools" --ostype Debian_64 --basefolder /vm --register
VBoxManage modifyvm "tools" --firmware bios --boot1 dvd --boot2 disk --boot3 none --boot4 none
VBoxManage modifyvm "tools" --memory 6144 --cpus 3 --audio-driver none --graphicscontroller vmsvga --vram 16
VBoxManage createhd --filename /vm/tools/tools.vdi --size 35000 --variant Standard
VBoxManage storagectl "tools" --name "SATA Controller" --add sata --controller IntelAhci
VBoxManage storageattach "tools" --storagectl "SATA Controller" --port 0 --device 0 --type hdd --medium /vm/tools/tools.vdi --nonrotational on --hotpluggable on
VBoxManage modifyvm "k8s-master" --macaddress1 0800272762D6
VBoxManage setextradata "tools" "VBoxInternal/Devices/ahci/0/Config/Port0/IsSSD" 1
VBoxManage modifyvm "tools" --nic1 bridged --bridgeadapter1 enp5s0
VBoxManage storagectl "tools" --name "IDE Controller" --add ide
VBoxManage storageattach "tools" --storagectl "IDE Controller" --port 0 --device 0 --type dvddrive --medium "$OUT_ISO"


  parent_folder=/vm
  nic=enp2s0
  OUT_ISO="/vm/iso/debian-13.1.0-amd64-netinst-custom.iso"
  cpus=1
  memory=2000
  diskSize=20000

#!/usr/bin/env bash

parent_folder="/vm"
nic="enp2s0"
OUT_ISO="/vm/iso/debian-13.1.0-amd64-netinst-custom.iso"
cpus=1
memory=2000
diskSize=20000
name="tools"

# Crear la VM
VBoxManage createvm --name "$name" --ostype Debian_64 --basefolder "$parent_folder" --register
# Configuración básica de arranque y hardware
VBoxManage modifyvm "$name" \
  --firmware bios \
  --boot1 dvd --boot2 disk --boot3 none --boot4 none \
  --memory "$memory" \
  --cpus "$cpus" \
  --audio-driver none \
  --graphicscontroller vmsvga \
  --vram 16
# Crear disco virtual
VBoxManage createhd --filename "$parent_folder/$name/$name.vdi" --size "$diskSize" --variant Standard 2>&1
# Crear y asociar el controlador SATA
VBoxManage storagectl "$name" --name "SATA Controller" --add sata --controller IntelAhci
VBoxManage storageattach "$name" \
  --storagectl "SATA Controller" \
  --port 0 --device 0 \
  --type hdd \
  --medium "$parent_folder/$name/$name.vdi" \
  --nonrotational on --hotpluggable on
# Crear y asociar el controlador IDE para el ISO
VBoxManage storagectl "$name" --name "IDE Controller" --add ide
VBoxManage storageattach "$name" \
  --storagectl "IDE Controller" \
  --port 0 --device 0 \
  --type dvddrive \
  --medium "$OUT_ISO"
# Configurar red en modo puente
VBoxManage modifyvm "$name" \
  --nic1 bridged \
  --bridgeadapter1 "$nic" \
  --nicpromisc1 allow-all
vm_uuid=$(VBoxManage showvminfo "$name" --machinereadable | grep '^UUID=' | cut -d'"' -f2)

echo "UUID:$vm_uuid"
