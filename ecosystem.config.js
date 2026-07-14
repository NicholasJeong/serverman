// pm2 설정 파일 — 실행: pm2 start ecosystem.config.js
module.exports = {
  apps: [
    {
      name: 'serverman',
      script: 'server.js',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '256M',
      env: {
        NODE_ENV: 'production',
        PORT: 3003,
        HOST: '0.0.0.0'
      },
      // 로그
      error_file: 'logs/serverman-error.log',
      out_file: 'logs/serverman-out.log',
      merge_logs: true,
      time: true
    }
  ]
};
