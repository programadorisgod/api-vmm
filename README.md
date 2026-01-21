# api-cloud-provider

## Descripción

**api-cloud-provider** es una API desarrollada en Node.js y TypeScript que permite gestionar máquinas virtuales KVM/libvirt a través de comandos virsh. Proporciona endpoints RESTful para crear, listar, consultar, modificar el estado y eliminar máquinas virtuales, así como verificar el estado de salud del servicio y obtener información del sistema.

## Características principales

- Crear nuevas máquinas virtuales con configuración personalizada usando virt-install
- Listar todas las máquinas virtuales existentes en el hypervisor
- Consultar información detallada de una máquina virtual específica
- Cambiar el estado de una máquina virtual (iniciar, apagar, pausar, reanudar, destruir, etc.)
- Operaciones masivas sobre todas las máquinas virtuales (iniciar todas, apagar todas, eliminar todas)
- Endpoint de salud para verificar la conectividad con libvirt
- Endpoint de información del sistema (CPU, memoria, almacenamiento)
- Detección automática de direcciones IP de las máquinas virtuales

## Tecnologías utilizadas

- **Runtime**: Node.js con TypeScript
- **Framework web**: Express.js
- **Virtualización**: KVM/QEMU con libvirt
- **Herramientas**: virsh, virt-install

## Estructura del proyecto

```
src/
  app.ts                          # Configuración principal de Express y middlewares
  index.ts                        # Punto de entrada, inicializa el servidor
  vm/
    controller/
      vm.ts                       # Controladores para los endpoints de VM
    service/
      create.ts                   # Servicio para crear VMs con virt-install
      change-status.ts            # Servicio para cambiar el estado de VMs con virsh
      get.ts                      # Servicio para obtener información de una VM
      get-all.ts                  # Servicio para obtener todas las VMs
      healt.ts                    # Servicio de verificación de estado de libvirt
      get-system-info.ts          # Servicio de información del sistema
    interface/
      vm.ts                       # Interfaz TypeScript para la entidad VM
    types/
      vm-status.ts                # Tipos para los estados de VM
    routes/
      vm.ts                       # Definición de rutas y endpoints
    utils/
      get.ts                      # Utilidad para parsear datos de virsh dominfo
      get-all.ts                  # Utilidad para parsear datos de múltiples VMs
```

## Instalación

### Prerrequisitos

- Node.js (versión 18 o superior)
- KVM/QEMU instalado y configurado
- libvirt-daemon-system
- virt-install
- virsh
- Permisos para ejecutar comandos virsh (usuario en grupo libvirt)

### Instalación del entorno KVM/libvirt

En sistemas basados en Debian/Ubuntu:
```bash
sudo apt update
sudo apt install qemu-kvm libvirt-daemon-system libvirt-clients bridge-utils virt-install
sudo usermod -a -G libvirt $USER
sudo systemctl enable libvirtd
sudo systemctl start libvirtd
```

### Configuración del proyecto

1. Clona el repositorio:
   ```bash
   git clone <repository-url>
   cd api-cloud-provider
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Configura las variables de entorno en un archivo `.env`:
   ```bash
   NODE_ENV=development
   PORT=3000
   ```

4. Asegúrate de tener los directorios necesarios:
   ```bash
   sudo mkdir -p /vm/iso /vm/storage
   ```

5. Coloca tu ISO de instalación en `/vm/iso/debian-13.1.0-amd64-netinst-custom.iso`

## Uso

### Desarrollo
```bash
npm run dev
```

### Producción
```bash
npm run build
npm start
```

El servidor se ejecutará en `http://localhost:3000`

## API Endpoints

### Estado del servicio

**GET** `/api/v1/health`

Verifica la conectividad con libvirt.

```bash
curl -X GET http://localhost:3000/api/v1/health
```

Respuesta:
```json
{"status": "active"}
```

### Información del sistema

**GET** `/api/v1/system/info`

Obtiene información sobre recursos del sistema.

```bash
curl -X GET http://localhost:3000/api/v1/system/info
```

Respuesta:
```json
{
  "system": {
    "cpus": 8,
    "totalMemory": 16,
    "totalStorage": 500
  }
}
```

### Listar todas las máquinas virtuales

**GET** `/api/v1/vms`

Lista todas las máquinas virtuales con información detallada.

```bash
curl -X GET http://localhost:3000/api/v1/vms
```

Respuesta:
```json
{
  "vms": [
    {
      "id": "1",
      "name": "Server",
      "uuid": "435e96cf-8d46-4502-b215-d6b23b8b958f",
      "ostype": "hvm",
      "state": "running",
      "cpu(s)": "1",
      "cputime": "11,2s",
      "maxmemory": "3145728 KiB",
      "usedmemory": "3145728 KiB",
      "persistent": "yes",
      "autostart": "disable",
      "managedsave": "no",
      "securitymodel": "apparmor",
      "securitydoi": "0",
      "securitylabel": "libvirt-435e96cf-8d46-4502-b215-d6b23b8b958f (enforcing)",
      "mac": "52:54:00:61:1e:e4",
      "ip": "192.x.x.x",
      "storage": "0.19 GB"
    }
  ]
}
```

### Consultar una máquina virtual específica

**GET** `/api/v1/vms/:name`

Obtiene información detallada de una máquina virtual específica.

```bash
curl -X GET http://localhost:3000/api/v1/vms/Server
```

Respuesta:
```json
{
  "vm": {
    "id": "1",
    "name": "Server",
    "uuid": "435e96cf-8d46-4502-b215-d6b23b8b958f",
    "ostype": "hvm",
    "state": "running",
    "cpu(s)": "1",
    "cputime": "11,5s",
    "maxmemory": "3145728 KiB",
    "usedmemory": "3145728 KiB",
    "persistent": "yes",
    "autostart": "disable",
    "managedsave": "no",
    "securitymodel": "apparmor",
    "securitydoi": "0",
    "securitylabel": "libvirt-435e96cf-8d46-4502-b215-d6b23b8b958f (enforcing)",
    "mac": "52:54:00:61:1e:e4",
    "ip": "192.168.122.7"
  }
}
```

### Cambiar el estado de una máquina virtual

**PUT** `/api/v1/vms/:name/status`

Modifica el estado de una máquina virtual específica.

```bash
curl -X PUT http://localhost:3000/api/v1/vms/Server/status \
  -H "Content-Type: application/json" \
  -d '{"status": "shutdown"}'
```

**Estados disponibles:**
- `start` - Iniciar la VM
- `shutdown` - Apagar la VM de forma limpia
- `destroy` - Forzar apagado y eliminar la VM
- `suspend` - Pausar la VM
- `resume` - Reanudar la VM pausada
- `stop all` - Apagar todas las VMs
- `delete all` - Eliminar todas las VMs
- `start all` - Iniciar todas las VMs

Respuesta:
```json
{"vm": "Domain 'Server' is being shutdown"}
```

### Crear una máquina virtual

**POST** `/api/v1/vms`

Crea una nueva máquina virtual usando virt-install.

```bash
curl -X POST http://localhost:3000/api/v1/vms \
  -H "Content-Type: application/json" \
  -d '{
    "name": "test-vm",
    "ostype": "debian13",
    "cpus": 2,
    "memory": 2048,
    "storage": "20000"
  }'
```

**Parámetros requeridos:**
- `name`: Nombre de la VM
- `ostype`: Tipo de sistema operativo (ej: debian13)
- `cpus`: Número de CPUs virtuales
- `memory`: Memoria RAM en MB
- `storage`: Almacenamiento en MB

## Comandos virsh utilizados internamente

La API utiliza los siguientes comandos de virsh para gestionar las máquinas virtuales:

- `virsh list --all` - Listar todas las VMs
- `virsh dominfo <name>` - Información detallada de una VM
- `virsh start <name>` - Iniciar VM
- `virsh shutdown <name>` - Apagar VM
- `virsh destroy <name>` - Forzar apagado
- `virsh suspend <name>` - Pausar VM
- `virsh resume <name>` - Reanudar VM
- `virsh undefine <name> --remove-all-storage` - Eliminar VM y almacenamiento
- `virsh domiflist <name>` - Obtener interfaces de red
- `virt-install` - Crear nuevas VMs

## Detección de IPs

El sistema detecta automáticamente las direcciones IP de las máquinas virtuales usando:

1. `virsh domiflist` para obtener la dirección MAC
2. `arp -n` para resolver la IP a partir de la MAC

## Configuración de red

Las máquinas virtuales se crean con:
- Red predeterminada de libvirt (virbr0)
- Interfaz de red bridged cuando está disponible
- Asignación automática de direcciones MAC

## Troubleshooting

### Problemas comunes

1. **Error de permisos con virsh:**
   ```bash
   sudo usermod -a -G libvirt $USER
   newgrp libvirt
   ```

2. **libvirt no está ejecutándose:**
   ```bash
   sudo systemctl start libvirtd
   sudo systemctl enable libvirtd
   ```

3. **No se pueden crear VMs:**
   - Verificar que KVM esté habilitado: `kvm-ok`
   - Comprobar permisos en directorios: `/vm/iso`, `/vm/storage`

4. **No se detectan IPs:**
   - Verificar que las VMs tengan el agente qemu-guest-agent instalado
   - Comprobar configuración de red de libvirt

## Requisitos del sistema

- **Sistema operativo**: Linux (preferiblemente Ubuntu 20.04+ o Debian 11+)
- **Virtualización**: Soporte de hardware para KVM
- **Memoria**: Mínimo 4GB RAM (recomendado 8GB+)
- **Almacenamiento**: Suficiente espacio libre para las VMs
- **Permisos**: Usuario en grupo libvirt

## Autor

camidev

## Licencia

ISC
