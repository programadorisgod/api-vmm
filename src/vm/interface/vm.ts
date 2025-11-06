export interface VM {
  uuid: string;
  name: string;
  ostype: "Debian_64";
  cpus: number;
  memory: number;
  vmstate: "running" | "paused" | "powered off" | "aborted";
  storage: string | string;
  ip: string;
}
