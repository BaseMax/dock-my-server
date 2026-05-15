import simpleGit from "simple-git";
import fs from "fs";

export async function cloneRepo(gitUrl: string, destPath: string): Promise<void> {
  if (!fs.existsSync(destPath)) {
    fs.mkdirSync(destPath, { recursive: true });
  }
  const git = simpleGit();
  await git.clone(gitUrl, destPath, ["--depth=1"]);
}

export async function pullRepo(destPath: string): Promise<void> {
  const git = simpleGit(destPath);
  await git.pull();
}
