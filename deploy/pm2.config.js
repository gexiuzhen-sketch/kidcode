module.exports = {
  apps: [
    {
      name: 'kidcode-api',
      script: 'server.js',
      cwd: '/var/www/kidcode/backend',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      error_file: '/var/log/kidcode/error.log',
      out_file: '/var/log/kidcode/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
};
