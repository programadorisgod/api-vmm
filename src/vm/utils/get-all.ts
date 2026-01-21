import { VM } from "../interface/vm";

export const getAllVMs = (data: string): VM[] => {
  const vms: VM[] = [];
  let currentVm = {};
  console.log("Raw data:", data);

  const lines = data.trim().split("\n");

  for (let line of lines) {
    if (line.startsWith("Name=") && Object.keys(currentVm).length > 0) {
      vms.push({ ...currentVm } as VM);
      currentVm = {};
    }

    const [rawKey, ...restValue] = line.split(":");
    const value = restValue.join(":").trim();
    const key = rawKey.trim().toLowerCase().replace(/\s+/g, "");

    if (!key || !value) continue;

    if (key !== "storage") currentVm[key] = value;

    const storageInGB = (parseInt(value) / 1000).toFixed(2) + " GB";

    currentVm["storage"] = storageInGB;
  }
  if (Object.keys(currentVm).length > 0) vms.push({ ...currentVm } as VM);

  return vms;
};
