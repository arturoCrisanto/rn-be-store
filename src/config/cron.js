import cron from "cron";
import https from "https";
import "dotenv/config";
import { logger } from "../lib/logger.js";
//need to sync with the server health endpoint every 14 minutes
//so need to create a /api/health endpoint in server.js
const job = new cron.CronJob("*/14 * * * *", function () {
  //send GET request to the /api/health endpoint
  https
    .get(`${process.env.API_URL}/api/health`, (res) => {
      if (res.statusCode === 200) {
        logger.info("GET request sent successfully from CRON job");
      } else
        logger.error(
          `Failed to send GET request for CRON job. Status code: ${res.statusCode},error: ${res.statusMessage}`
        );
    })
    .on("error", (e) => logger.error("Error while sending request", e));
});

export default job;

// CRON JOB EXPLANATION:
// Cron jobs are scheduled tasks that run periodically at fixed intervals
// we want to send 1 GET request for every 14 minutes

// How to define a "Schedule"?
// You define a schedule using a cron expression, which consists of 5 fields representing:

//! MINUTE, HOUR, DAY OF THE MONTH, MONTH, DAY OF THE WEEK

//? EXAMPLES && EXPLANATION:
//* 14 * * * * - Every 14 minutes
//* 0 0 * * 0 - At midnight on every Sunday
//* 30 3 15 * * - At 3:30 AM, on the 15th of every month
//* 0 0 1 1 * - At midnight, on January 1st
//* 0 * * * * - Every hour
