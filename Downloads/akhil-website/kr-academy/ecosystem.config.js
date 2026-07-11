module.exports = {
  apps: [
    {
      name: "kr-academy-api",
      script: "./server.js",
      instances: "max", // Utilize all available CPU cores on the Hostinger VPS
      exec_mode: "cluster", // Enable cluster mode for load balancing across instances
      watch: false, // Turn off watch in production to avoid random restarts
      max_memory_restart: "1G", // Auto-restart if memory exceeds 1GB
      env: {
        NODE_ENV: "production",
        PORT: 5000
      },
      env_production: {
        NODE_ENV: "production",
        PORT: 5000
      },
      error_file: "./logs/pm2_err.log",
      out_file: "./logs/pm2_out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      combine_logs: true,
      merge_logs: true
    }
  ]
};
