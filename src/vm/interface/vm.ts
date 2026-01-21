export interface VM {
  uuid: string;
  name: string;
  ostype: "debian13";
  cpus: number;
  memory: number;
  vmstate: "running" | "paused" | "shut off" | "crashed" | "idle";
  storage: string | string;
  ip: string;
}
