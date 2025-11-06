# api-cloud-provider

## Descripción

**api-cloud-provider** es una API desarrollada en Node.js y TypeScript que permite gestionar máquinas virtuales de VirtualBox de manera remota. Proporciona endpoints para crear, listar, consultar, modificar el estado y eliminar máquinas virtuales, así como verificar el estado de salud del servicio.

## Características principales

- Crear nuevas máquinas virtuales con configuración personalizada.
- Listar todas las máquinas virtuales existentes.
- Consultar información detallada de una máquina virtual específica.
- Cambiar el estado de una máquina virtual (iniciar, apagar, pausar, reanudar, eliminar, etc.).
- Operaciones masivas sobre todas las máquinas virtuales (iniciar todas, apagar todas, eliminar todas).
- Endpoint de salud para verificar si el servicio está activo.

## Estructura del proyecto

```
src/
  app.ts                # Configuración principal de Express y middlewares
  index.ts              # Punto de entrada, inicializa el servidor
  vm/
    controller/
      vm.ts             # Lógica de controladores para los endpoints de VM
    service/
      create.ts         # Servicio para crear VMs
      change-status.ts  # Servicio para cambiar el estado de VMs
      get.ts            # Servicio para obtener una VM
      get-all.ts        # Servicio para obtener todas las VMs
      healt.ts          # Servicio de salud
    interface/
      vm.ts             # Interfaz TypeScript para la entidad VM
    types/
      vm-status.ts      # Tipos para los estados de VM
    routes/
      vm.ts             # Definición de rutas y endpoints relacionados a VMs
    utils/
      get.ts            # Utilidad para parsear datos de una VM
      get-all.ts        # Utilidad para parsear datos de todas las VMs
```

## Instalación

1. Clona el repositorio.
2. Instala las dependencias:
   ```
   npm install
   ```
3. Configura las variables de entorno necesarias en un archivo `.env`.

## Uso

- Para desarrollo:
  ```
  npm run dev
  ```
- Para producción:
  ```
  npm run build
  npm start
  ```

## Endpoints principales

### Verificar estado del servicio

```sh
curl -X GET http://localhost:3000/api/v1/health
```
Respuesta:
```json
{"status":"active"}
```

### Listar todas las máquinas virtuales

```sh
curl -X GET http://localhost:3000/api/v1/vms/
```
Respuesta:
```json
{
  "vms": [
    {
      "name": "k8s-master",
      "storage": "0.19 GB",
      "ostype": "debian (64-bit)",
      "uuid": "8088aae8-698d-4b99-864e-c9373b40b476",
      "memory": "2096",
      "cpus": "2",
      "vmstate": "running",
      "ip": "192.168.80.15"
    },
    ...
  ]
}
```

### Consultar una máquina virtual específica

```sh
curl -X GET http://localhost:3000/api/v1/vms/k8s-master
```
Respuesta:
```json
{
  "vm": {
    "name": "k8s-master",
    "ostype": "debian (64-bit)",
    "uuid": "8088aae8-698d-4b99-864e-c9373b40b476",
    "memory": "2096",
    "cpus": "2",
    "vmstate": "running",
    "storage_path": "/vm/k8s-master/k8s-master.vdi",
    "storage": "20.00 GB",
    "ip": "192.168.80.15"
  }
}
```

### Cambiar el estado de una máquina virtual

```sh
curl -X PUT http://localhost:3000/api/v1/vms/k8s-master/status \
  -H "Content-Type: application/json" \
  -d '{"status": "power off"}'
```
Valores posibles para `status`:
- "start"
- "power off"
- "pause"
- "delete"
- "stop all"
- "delete all"
- "resume"
- "start all"

## Requisitos

- Node.js
- VirtualBox instalado y accesible desde la línea de comandos.
- Permisos para ejecutar comandos de VirtualBox y escaneo de red (para obtener IPs).

## Autor

camidev

## Licencia

ISC