#!/usr/bin/env bash

echo "-------------INFO VM KVM/LIBVIRT-----------------"

# List all VMs basic info
for vm in $(virsh list --all | awk 'NR>2 {print $2}'); do
    echo "------------------------------"
    virsh dominfo "$vm"
    echo "------------------------------"
done

echo "-------------GET ALL VMs-----------------"
# Get all VMs with detailed info including MAC and IP
for vm in $(virsh list --all | awk 'NR>2 {print $2}'); do
    echo "------------------------------"
    echo "VM: $vm"

    # Get domain info
    info=$(virsh dominfo "$vm")
    echo "$info"

    # Get MAC address
    mac=$(virsh domiflist "$vm" | grep network | awk '{print $5}')
    echo "MAC: $mac"

    # Get IP address using ARP table
    ip=$(arp -n | grep "$mac" | awk '{print $1}')
    echo "IP: $ip"

    # Get storage info (approximate)
    storage_info=$(virsh domblklist "$vm" --details | grep disk)
    echo "Storage info: $storage_info"

    echo "------------------------------"
done

echo "-------------GET SINGLE VM-----------------"
# Get specific VM info (replace 'Server' with actual VM name)
vm_name="Server"
if virsh list --all | grep -q "$vm_name"; then
    echo "Getting info for VM: $vm_name"

    # Domain info
    vm_info=$(virsh dominfo "$vm_name")
    echo "$vm_info"

    # MAC address
    vm_mac=$(virsh domiflist "$vm_name" | grep network | awk '{print $5}')
    echo "MAC: $vm_mac"

    # IP address
    vm_ip=$(arp -n | grep "$vm_mac" | awk '{print $1}')
    echo "IP: $vm_ip"

    # Storage details
    virsh domblklist "$vm_name" --details
else
    echo "VM '$vm_name' not found"
fi

echo "-------------CHANGE STATUS EXAMPLES-----------------"

# Start VM
# virsh start "vm-name"

# Shutdown VM (graceful)
# virsh shutdown "vm-name"

# Force stop (destroy)
# virsh destroy "vm-name"

# Suspend VM
# virsh suspend "vm-name"

# Resume VM
# virsh resume "vm-name"

# Delete VM completely (destroy + undefine with storage removal)
# virsh destroy "vm-name"
# virsh undefine "vm-name" --remove-all-storage

echo "-------------BULK OPERATIONS-----------------"

# Stop all running VMs
echo "Stop all VMs:"
# for vm in $(virsh list --state-running --name); do
#     virsh shutdown "$vm" || true
# done

# Start all VMs that are shut off
echo "Start all VMs:"
# for vm in $(virsh list --state-shutoff --name); do
#     virsh start "$vm" || true
# done

# Delete all VMs (DANGEROUS!)
echo "Delete all VMs (commented for safety):"
# for vm in $(virsh list --all --name); do
#     virsh destroy "$vm" 2>/dev/null || true
#     virsh undefine "$vm" --remove-all-storage 2>/dev/null || true
# done

echo "-------------CREATE VM EXAMPLE-----------------"

# VM configuration variables
parent_folder="/vm/storage"
OUT_ISO="/vm/iso/debian-13.1.0-amd64-netinst-custom.iso"
cpus=1
memory=2048  # in MB
diskSize=20  # in GB
name="test-vm"

echo "Create VM command (commented for safety):"
echo "# virt-install \\"
echo "#   --name \"$name\" \\"
echo "#   --ram \"$memory\" \\"
echo "#   --vcpus \"$cpus\" \\"
echo "#   --cpu host \\"
echo "#   --disk path=\"$parent_folder/$name.qcow2\",format=qcow2,size=\"$diskSize\" \\"
echo "#   --cdrom \"$OUT_ISO\" \\"
echo "#   --network network=default \\"
echo "#   --graphics none \\"
echo "#   --console pty,target_type=serial \\"
echo "#   --os-variant \"debian11\" \\"
echo "#   --boot cdrom,hd \\"
echo "#   --noautoconsole \\"
echo "#   --noreboot"

echo "-------------NETWORK INFO-----------------"

# Show libvirt networks
echo "Available networks:"
virsh net-list --all

# Show default network details
echo "Default network info:"
virsh net-info default

echo "-------------STORAGE POOLS-----------------"

# Show storage pools
echo "Storage pools:"
virsh pool-list --all

# Show default pool info if exists
if virsh pool-list | grep -q "default"; then
    echo "Default pool info:"
    virsh pool-info default
fi

echo "-------------SYSTEM INFO-----------------"

# Show hypervisor info
echo "Hypervisor info:"
virsh version

# Show host capabilities
echo "Host capabilities (summary):"
virsh capabilities | grep -E "<arch>|<machine>|<cpu>|<memory>"

# Show node info
echo "Node info:"
virsh nodeinfo

echo "-------------USEFUL COMMANDS REFERENCE-----------------"
echo "# List all VMs: virsh list --all"
echo "# List running VMs: virsh list"
echo "# VM details: virsh dominfo <vm-name>"
echo "# VM XML config: virsh dumpxml <vm-name>"
echo "# VM console: virsh console <vm-name>"
echo "# VM monitor: virsh qemu-monitor-command <vm-name> --hmp 'info status'"
echo "# VM stats: virsh domstats <vm-name>"
echo "# Network interfaces: virsh domiflist <vm-name>"
echo "# Storage devices: virsh domblklist <vm-name>"
echo "# Take snapshot: virsh snapshot-create-as <vm-name> <snapshot-name>"
echo "# List snapshots: virsh snapshot-list <vm-name>"
