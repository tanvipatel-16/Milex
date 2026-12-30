'use strict';
// Usage: npm run hash-password
// Type the admin password Tanvi chooses; copy the printed hash into
// Render -> Environment -> ADMIN_PASSWORD_HASH. Never commit the password.
const readline = require('readline');
const { hashPassword } = require('../auth');

const rl = readline.createInterface({ input: process.stdin, output: process.stderr });
rl.question('Admin password (input is visible — run this only on your own computer): ', function (password) {
  rl.close();
  if (!password || password.length < 8) {
    console.error('Please use a password of at least 8 characters.');
    process.exit(1);
  }
  process.stdout.write(hashPassword(password) + '\n');
});
