import { execSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import util from "node:util";

import ts from "typescript";

const styleText = util.hasOwnProperty("styleText") ? util.styleText : (_color, message) => message;

const BUILD_BASE = resolve("./build/Release");
const SRC_BASE = resolve("./src");
const WSXCMXNET_VERSION = "1.1.0";
// Установка окружения
const ENV = process.env.BUILD_ENV || "dev";

async function clean() {
  if (!existsSync(BUILD_BASE)) {
    console.log(styleText("greenBright", `🛠️ ${new Date().toLocaleDateString()} Директория ${BUILD_BASE} отсутствует, очищать нечего`));
    return;
  }

  // Не удаляем директрорию, так как Docker её потеряет
  const preserved = new Set(["agents"]);

  for (const entry of readdirSync(BUILD_BASE, { withFileTypes: true })) {
    if (preserved.has(entry.name)) {
      readdirSync(resolve(BUILD_BASE, entry.name), { withFileTypes: true }).forEach(((subEntry) => {
        rmSync(resolve(BUILD_BASE, entry.name, subEntry.name), {
          recursive: true,
          force: true
        });
      }));

      continue;
    }

    rmSync(resolve(BUILD_BASE, entry.name), {
      recursive: true,
      force: true
    });
  }

  console.log(styleText("greenBright", `🛠️ ${new Date().toLocaleDateString()} Очищена директория ${BUILD_BASE}`));
};

function lint() {
  execSync(
    // eslint-disable-next-line max-len
    "eslint -c eslint.config.mjs . --ignore-pattern \"eslint.config.mjs\" --ignore-pattern \"auth/**/*\" --ignore-pattern \"source/**/*\" --ignore-pattern \"static/**/*\" --ignore-pattern \"typings/**/*\"",
    {
      cwd: SRC_BASE,
      stdio: "inherit"
    }
  );

  execSync("eslint -c eslint.config.mjs typings/shared", {
    cwd: SRC_BASE,
    stdio: "inherit"
  });
}

// 🔍 Проверка обязательных параметров в config.json
function validateApiConfig() {
  const configPath = resolve(SRC_BASE, "SHRF/config.json");
  const config = JSON.parse(readFileSync(configPath, "utf-8"));

  const isEmpty = (obj) => !obj || Object.keys(obj).length === 0;

  if (isEmpty(config.network?.hosts)) {
    throw new Error("💩 В config.json не указаны разрешенные hosts. Заполните поле \"network.hosts\"");
  }

  if (isEmpty(config?.network.origins)) {
    throw new Error("💩 В config.json не указаны разрешенные origins. Заполните поле \"network.origins\"");
  }

  console.log(styleText("yellow", "✅ Проверка config.json пройдена"));
}

async function build() {
  const { config, error } = ts.readConfigFile(resolve(SRC_BASE, "tsconfig.json"), ts.sys.readFile);

  if (error !== undefined) {
    throw new Error(`Произошла ошибка при чтении tsconfig.json: ${error}`);
  }

  console.log(styleText("blueBright", `🛠️ Используется конфигурция окружения "${ENV}"`));

  console.log(styleText("blueBright", `🛠️ Используется SHRF-конфигурация окружения "${ENV}"`));

  validateApiConfig();

  console.log(styleText("blueBright", `🛠️ ${new Date().toLocaleDateString()} Подготовка билда (${ENV})`));

  execSync("wshcmx build --retain-non-ascii-characters", {
    cwd: SRC_BASE,
    stdio: "inherit"
  });

  const outDir = resolve(SRC_BASE, config.compilerOptions.outDir);
  const sourceWshcmxnetPath = `.cache/wshcmx-${WSXCMXNET_VERSION}/wshcmx-net`;
  const outputWshcmxnetPath = resolve(outDir, "wshcmx/net");

  if (existsSync(outputWshcmxnetPath)) {
    unlinkSync(outputWshcmxnetPath);
  }

  // Перемещаем статические файлы
  cpSync(resolve("node_modules/@wshcmx/lib"), resolve(outDir, "wshcmx/lib"), { recursive: true });
  cpSync(resolve("src/views"), resolve(outDir, "views"), { recursive: true });
  cpSync(resolve("src/static"), resolve(outDir, "static"), { recursive: true });
  cpSync(resolve(sourceWshcmxnetPath), outputWshcmxnetPath, { recursive: true });
  cpSync(resolve(SRC_BASE, "SHRF/init.xml"), resolve(outDir, "init.xml"), { recursive: true });
  cpSync(resolve(SRC_BASE, "source/api_ext.xml"), resolve(outDir, "source/api_ext.xml"), { recursive: true });

  const shaCommitHash = execSync("git rev-parse --short HEAD").toString("utf-8").trim();
  const apiVersion = `${JSON.parse(readFileSync("package.json", "utf-8")).version}-${shaCommitHash}`;
  const configPath = resolve(outDir, "SHRF/config.json");

  writeFileSync(configPath, JSON.stringify({
    ...JSON.parse(readFileSync(configPath, "utf-8").trim()),
    version: apiVersion,
    env: ENV
  }, null, 4));

  console.log(styleText("greenBright", `🛠️ ${new Date().toLocaleDateString()} Перемещены статические файлы`));

  cpSync(resolve(SRC_BASE, "migrations"), resolve(outDir, "migrations"), { recursive: true });
  console.log(styleText("greenBright", `🛠️ ${new Date().toLocaleDateString()} Перемещены миграции`));
}

function watch() {
  build();

  execSync("wshcmx watch --retain-non-ascii-characters", {
    cwd: SRC_BASE,
    stdio: "inherit"
  });
}

const [command] = process.argv.slice(2);

switch (command) {
  case "clean":
    clean();
    break;
  case "lint":
    lint();
    break;
  case "build":
    clean();
    build();
    break;
  case "watch":
    watch();
    break;
  default:
    console.log("Неизвестная команда");
    break;
}
