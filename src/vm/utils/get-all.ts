import { VM } from "../interface/vm";

export const getAllVMs = (data: string): VM[] => {
  const vms: VM[] = [];
  let currentVm = {};

  const vmLines = data.trim().split("\n");
  for (let line of vmLines) {
    if (line.startsWith("name=") && Object.keys(currentVm).length > 0) {
      vms.push({ ...currentVm } as VM);
      currentVm = {};
    }

    const [key, value] = line.split("=");
    if (!key || !value) continue;

    const cleanKey = key.replace(/"/g, "").trim().toLowerCase();
    const cleanValue = value.replace(/"/g, "").trim().toLowerCase();

    if (cleanKey !== "storage") currentVm[cleanKey] = cleanValue;

    const storageInGB = (parseInt(cleanValue) / 1000).toFixed(2) + " GB";

    currentVm["storage"] = storageInGB;
  }
  if (Object.keys(currentVm).length > 0) vms.push({ ...currentVm } as VM);

  return vms;
};
