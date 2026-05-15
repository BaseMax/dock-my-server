import Dockerode from "dockerode";
import { exec, spawn } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import type { ContainerInfo, ContainerStats, ContainerStatus } from "@/types";
import { getDecryptedEnvVars } from "@/lib/api-handlers/env-vars";

const execAsync = promisify(exec);

function resolveDockerOptions(): Dockerode.DockerOptions {
  if (process.env.DOCKER_HOST) {
    return {
      host: process.env.DOCKER_HOST,
      port: parseInt(process.env.DOCKER_PORT || "2376"),
      protocol: (process.env.DOCKER_PROTOCOL as "http" | "https") || "http",
    };
  }
  if (process.env.DOCKER_SOCKET_PATH) {
    return { socketPath: process.env.DOCKER_SOCKET_PATH };
  }
  if (process.platform === "win32") {
    return { socketPath: "//./pipe/docker_engine" };
  }
  return { socketPath: "/var/run/docker.sock" };
}

export const docker = new Dockerode(resolveDockerOptions());

interface ProjectRef {
  id: string;
  path: string;
  projectType: string;
  composeFile: string;
  dockerfilePath: string;
}

function containerName(projectId: string) {
  return `dock-srv-${projectId}`;
}

function composePath(project: ProjectRef) {
  return path.join(project.path, project.composeFile);
}

export async function getComposeStatus(project: ProjectRef): Promise<ContainerStatus> {
  const cPath = composePath(project);
  if (!fs.existsSync(cPath)) return "error";
  try {
    const { stdout } = await execAsync(
      `docker compose -f "${cPath}" ps --format json`,
      { cwd: project.path, timeout: 10_000 }
    );
    if (!stdout.trim()) return "stopped";
    const containers = stdout
      .trim()
      .split("\n")
      .map((l) => { try { return JSON.parse(l); } catch { return null; } })
      .filter(Boolean) as Array<Record<string, string>>;
    if (!containers.length) return "stopped";

    let running = 0, errored = 0, restarting = 0;
    for (const c of containers) {
      const state = (c.State || "").toLowerCase();
      if (state === "running") { running++; continue; }
      if (state === "restarting") { restarting++; continue; }
      if (state === "dead") { errored++; continue; }
      if (state === "exited") {
        // Extract exit code from Status string, e.g. "Exited (1) 3 minutes ago"
        const m = (c.Status || "").match(/Exited \((\d+)\)/i);
        if (m && parseInt(m[1]) !== 0) errored++;
      }
    }

    const total = containers.length;
    if (restarting > 0) return "building";
    if (running === total) return "running";
    if (errored > 0 && running === 0) return "error";
    if (running > 0) return "partial"; // some running, some not
    if (errored > 0) return "error";   // all errored
    return "stopped";
  } catch {
    return "error";
  }
}

export async function startCompose(project: ProjectRef): Promise<void> {
  const cPath = composePath(project);
  const envVars = await getDecryptedEnvVars(project.id).catch(() => ({}));
  await execAsync(`docker compose -f "${cPath}" up -d`, {
    cwd: project.path, timeout: 120_000,
    env: { ...process.env, ...envVars },
  });
}

export async function stopCompose(project: ProjectRef): Promise<void> {
  const cPath = composePath(project);
  await execAsync(`docker compose -f "${cPath}" down`, { cwd: project.path, timeout: 60_000 });
}

export async function restartCompose(project: ProjectRef): Promise<void> {
  const cPath = composePath(project);
  const envVars = await getDecryptedEnvVars(project.id).catch(() => ({}));
  await execAsync(`docker compose -f "${cPath}" restart`, {
    cwd: project.path, timeout: 60_000,
    env: { ...process.env, ...envVars },
  });
}

export async function rebuildCompose(project: ProjectRef): Promise<void> {
  const cPath = composePath(project);
  const envVars = await getDecryptedEnvVars(project.id).catch(() => ({}));
  await execAsync(
    `docker compose -f "${cPath}" up -d --build --force-recreate --pull always`,
    { cwd: project.path, timeout: 300_000, env: { ...process.env, ...envVars } }
  );
}

export async function getComposeContainers(project: ProjectRef): Promise<ContainerInfo[]> {
  const cPath = composePath(project);
  if (!fs.existsSync(cPath)) return [];
  try {
    const { stdout } = await execAsync(
      `docker compose -f "${cPath}" ps --format json`,
      { cwd: project.path, timeout: 10_000 }
    );
    if (!stdout.trim()) return [];
    return stdout
      .trim()
      .split("\n")
      .map((l) => { try { return JSON.parse(l); } catch { return null; } })
      .filter(Boolean)
      .map((c: Record<string, unknown>) => ({
        id: String(c.ID || "").slice(0, 12),
        name: String(c.Name || c.Service || ""),
        image: String(c.Image || ""),
        status: String(c.Status || ""),
        state: String(c.State || ""),
        ports: c.Publishers
          ? (c.Publishers as Array<{ PublishedPort: number; TargetPort: number }>)
              .filter((p) => p.PublishedPort)
              .map((p) => `${p.PublishedPort}:${p.TargetPort}`)
          : [],
        created: 0,
      }));
  } catch {
    return [];
  }
}

export async function getDockerfileStatus(project: ProjectRef): Promise<ContainerStatus> {
  try {
    const container = docker.getContainer(containerName(project.id));
    const info = await container.inspect();
    const s = info.State;
    if (s.Running) return "running";
    if (s.Restarting) return "building";
    if (s.Dead || s.OOMKilled) return "error";
    if (s.ExitCode !== 0) return "error";
    return "stopped";
  } catch {
    return "stopped";
  }
}

export async function startDockerfile(project: ProjectRef): Promise<void> {
  const cName = containerName(project.id);
  const imageName = `dock-srv-${project.id}:latest`;

  try {
    const c = docker.getContainer(cName);
    const info = await c.inspect();
    if (!info.State.Running) {
      await c.start();
      return;
    }
    return;
  } catch { /* doesn't exist, build & run */ }

  const dfPath = path.join(project.path, project.dockerfilePath);
  await execAsync(
    `docker build -t "${imageName}" -f "${dfPath}" "${project.path}"`,
    { timeout: 300_000 }
  );
  await execAsync(
    `docker run -d --name "${cName}" --restart unless-stopped "${imageName}"`,
    { timeout: 30_000 }
  );
}

export async function stopDockerfile(project: ProjectRef): Promise<void> {
  try {
    const c = docker.getContainer(containerName(project.id));
    await c.stop({ t: 10 });
    await c.remove();
  } catch { /* already stopped/removed */ }
}

export async function restartDockerfile(project: ProjectRef): Promise<void> {
  const c = docker.getContainer(containerName(project.id));
  await c.restart({ t: 10 });
}

export async function rebuildDockerfile(project: ProjectRef): Promise<void> {
  await stopDockerfile(project);
  await startDockerfile(project);
}

export async function getContainerStats(containerId: string): Promise<ContainerStats | null> {
  try {
    const container = docker.getContainer(containerId);
    return new Promise((resolve) => {
      container.stats({ stream: false }, (err, data) => {
        if (err || !data) return resolve(null);
        const cpuDelta = data.cpu_stats.cpu_usage.total_usage - data.precpu_stats.cpu_usage.total_usage;
        const systemDelta = data.cpu_stats.system_cpu_usage - data.precpu_stats.system_cpu_usage;
        const cpuCount = data.cpu_stats.online_cpus || data.cpu_stats.cpu_usage.percpu_usage?.length || 1;
        const cpuPercent = systemDelta > 0 ? (cpuDelta / systemDelta) * cpuCount * 100 : 0;
        const memUsage = data.memory_stats.usage - (data.memory_stats.stats?.cache ?? 0);
        const memLimit = data.memory_stats.limit;
        const netRx = Object.values(data.networks || {}).reduce((s, n) => s + (n.rx_bytes || 0), 0);
        const netTx = Object.values(data.networks || {}).reduce((s, n) => s + (n.tx_bytes || 0), 0);
        resolve({
          cpuPercent: Math.round(cpuPercent * 100) / 100,
          memUsage,
          memLimit,
          memPercent: memLimit > 0 ? Math.round((memUsage / memLimit) * 10000) / 100 : 0,
          netRx,
          netTx,
        });
      });
    });
  } catch {
    return null;
  }
}

export function streamComposeLogs(
  project: ProjectRef,
  onData: (data: string) => void,
  onClose: () => void
): () => void {
  const cPath = composePath(project);
  const child = spawn("docker", [
    "compose", "-f", cPath, "logs", "-f", "--tail=300", "--no-log-prefix",
  ], { cwd: project.path });

  child.stdout.on("data", (d: Buffer) => onData(d.toString()));
  child.stderr.on("data", (d: Buffer) => onData(d.toString()));
  child.on("close", onClose);

  return () => { try { child.kill("SIGTERM"); } catch { /* ignore */ } };
}

export function streamDockerfileLogs(
  project: ProjectRef,
  onData: (data: string) => void,
  onClose: () => void
): () => void {
  const child = spawn("docker", [
    "logs", "-f", "--tail=300", containerName(project.id),
  ]);

  child.stdout.on("data", (d: Buffer) => onData(d.toString()));
  child.stderr.on("data", (d: Buffer) => onData(d.toString()));
  child.on("close", onClose);

  return () => { try { child.kill("SIGTERM"); } catch { /* ignore */ } };
}

export async function getProjectStatus(project: ProjectRef): Promise<ContainerStatus> {
  if (project.projectType === "compose") return getComposeStatus(project);
  return getDockerfileStatus(project);
}

export async function startProject(project: ProjectRef): Promise<void> {
  if (project.projectType === "compose") return startCompose(project);
  return startDockerfile(project);
}

export async function stopProject(project: ProjectRef): Promise<void> {
  if (project.projectType === "compose") return stopCompose(project);
  return stopDockerfile(project);
}

export async function restartProject(project: ProjectRef): Promise<void> {
  if (project.projectType === "compose") return restartCompose(project);
  return restartDockerfile(project);
}

export async function rebuildProject(project: ProjectRef): Promise<void> {
  if (project.projectType === "compose") return rebuildCompose(project);
  return rebuildDockerfile(project);
}
