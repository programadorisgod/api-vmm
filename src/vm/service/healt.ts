import { spawn } from "node:child_process";
export class HealthService {
  execute(): Promise<string> {
    return new Promise((resolve, reject) => {
      const cmd = spawn(
        `
        VBoxManage list runningvms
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

        if (cleanOutput === "") {
          resolve("inactive");
          return;
        }

        resolve(`active`);
      });
    });
  }
}
