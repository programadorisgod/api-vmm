import { VM } from "../interface/vm";

export const getVm = (data: string): VM => {
  return data
    .toString()
    .split("\n")
    .reduce((vm, rawLine) => {
      const line = rawLine.trim();
      if (!line || !line.includes(":")) return vm;

      const [rawKey, ...rest] = line.split(":");
      const rawValue = rest.join(":").trim();
      const key = rawKey.trim().toLowerCase().replace(/\s+/g, "");

      if (key === "storage") {
        const storageInGB = (parseInt(rawValue) / 1000).toFixed(2) + " GB";
        vm["storage"] = storageInGB;
        return vm;
      }

      vm[key] = rawValue;
      return vm;
    }, {} as VM);
};
