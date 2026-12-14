import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const scriptsDirectory = import.meta.dir;
const nodeModulesDirectory = join(scriptsDirectory, "node_modules");
const commanderPackagePath = join(
  nodeModulesDirectory,
  "commander",
  "package.json"
);

/**
 * 中文版改动：不再静默运行 bun install 或重启进程。
 * 运行前必须由用户或已审查的构建流程预先安装固定依赖。
 */
export function ensureDependenciesInstalled(): void {
  if (existsSync(commanderPackagePath)) {
    const version = JSON.parse(readFileSync(commanderPackagePath, "utf8")).version;
    if (version === "14.0.0") return;
  }

  throw new Error(
    "这个 pstack 中文版不会自动安装 watch-pr 的依赖。请先审查 " +
      scriptsDirectory +
      " 下的 package.json 与 bun.lock，再由你手动运行 bun install --frozen-lockfile；安装 commander 14.0.0 后重试。不要把这步交给自动流程。"
  );
}
