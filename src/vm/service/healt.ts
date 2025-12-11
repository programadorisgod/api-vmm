import { spawn } from "node:child_process";
export class HealthService {
  execute(): Promise<string> {
    return new Promise((resolve, reject) => {
      const cmd = spawn(
        `
        virsh list
        `,
        { shell: true },
      );

      let output = "";
      cmd.stdout.on("data", (data) => {
        output += data.toString();
      });

      cmd.stderr.on("data", (data) => {
        console.error(`Error: ${data}`);
        reject(data.toString());
      });

      cmd.on("close", (code) => {
        console.log(`Process exited with code ${code}`);
        const cleanOutput = output.trim();

        if (code !== 0) {
          reject(`Process exited with code ${code}`);
          return;
        }

        const lines = cleanOutput.split("\n");
        const vmLines = lines.slice(2);

        if (vmLines.length === 0) {
          resolve("inactive");
          return;
        }

        resolve(`active`);
      });
    });
  }
}
