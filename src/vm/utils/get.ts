import { VM } from "../interface/vm";

export const getVm = (data: string): VM => {
  return data
    .toString()
    .split("\n")
    .reduce((vm, line) => {
      const [key, value] = line.split("=");

      if (key && value) {
        console.log(`Key: ${key}, Value: ${value}`);
        const cleanKey = key.replace(/"/g, "").trim().toLowerCase();
        const cleanValue = value.replace(/"/g, "").trim().toLowerCase();

        if (cleanKey === "storage") {
          const storageInGB = (parseInt(cleanValue) / 1000).toFixed(2) + " GB";
          vm["storage"] = storageInGB;
          return vm;
        }

        vm[cleanKey] = cleanValue;
      }
      return vm;
    }, {} as VM);
};
