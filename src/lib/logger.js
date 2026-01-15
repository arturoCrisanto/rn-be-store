import chalk from "chalk";
import { formatDateTime } from "./dateFormat.js";

export const logger = {
  info: (message) => {
    console.log(
      chalk.blue(`[INFO] [${formatDateTime(new Date())}]`) + ` ${message}`
    );
  },
  error: (message) => {
    console.error(
      chalk.red(`[ERROR] [${formatDateTime(new Date())}]`) + ` ${message}`
    );
  },
  warn: (message) => {
    console.warn(
      chalk.magenta(`[WARN] [${formatDateTime(new Date())}]`) + ` ${message}`
    );
  },
  debug: (message) => {
    if (process.env.NODE_ENV === "development") {
      console.debug(
        chalk.yellow(`[DEBUG] [${formatDateTime(new Date())}]`) + ` ${message}`
      );
    }
  },
};

//sample usage
// logger.info("This is an info message");
// sample output: [INFO] [January 1, 2023, 10:00 AM] This is an info message

// install chalk package using npm or yarn
// this will give color to the log messages based on their level (info, error, debug)
// info - blue
// error - red
// debug - yellow
