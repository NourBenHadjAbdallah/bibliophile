#!/usr/bin/env node
// Creates or updates a dashboard account.
//   npm run add-user -- <username> [password]
// Without a password, a strong random one is generated and printed once.
// Only the bcrypt hash is stored (in .env → ADMIN_USERS, base64-encoded JSON). JWT_SECRET is created if missing.
// Online (Netlify), copy the ADMIN_USERS and JWT_SECRET lines into the site's environment variables.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';

const [username, givenPassword] = process.argv.slice(2);
if (!username || !/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
  console.error('الاستعمال: npm run add-user -- <اسم-المستخدم> [كلمة-السر]\n(اسم المستخدم: حروف لاتينية وأرقام و . _ - فقط)');
  process.exit(1);
}
if (givenPassword && givenPassword.length < 10) {
  console.error('كلمة السرّ قصيرة: 10 أحرف على الأقلّ.');
  process.exit(1);
}
const password = givenPassword || randomBytes(12).toString('base64url');

const file = '.env';
const lines = existsSync(file) ? readFileSync(file, 'utf8').split(/\r?\n/) : [];
const get = (key) => {
  const line = lines.find((l) => l.startsWith(key + '='));
  if (!line) return undefined;
  let v = line.slice(key.length + 1).trim();
  if (v.startsWith("'") && v.endsWith("'")) v = v.slice(1, -1);
  return v;
};
const set = (key, value) => {
  const i = lines.findIndex((l) => l.startsWith(key + '='));
  const line = `${key}='${value}'`;
  if (i >= 0) lines[i] = line; else lines.push(line);
};

let users = [];
const decode = (v) => (v.trim().startsWith('[') ? v : Buffer.from(v, 'base64').toString('utf8'));
try { users = JSON.parse(decode(get('ADMIN_USERS') || 'W10=')); } catch { users = []; }
const hash = await bcrypt.hash(password, 12);
const existing = users.find((u) => u.username.toLowerCase() === username.toLowerCase());
if (existing) existing.hash = hash; else users.push({ username, hash });
// base64, so no "$" from the bcrypt hash reaches the .env loader
set('ADMIN_USERS', Buffer.from(JSON.stringify(users)).toString('base64'));
if ((get('JWT_SECRET') || '').length < 32) set('JWT_SECRET', randomBytes(48).toString('base64url'));

writeFileSync(file, lines.filter((l, i) => l !== '' || i < lines.length - 1).join('\n') + '\n');
console.log(`${existing ? 'تمّ تحديث' : 'تمّ إنشاء'} الحساب «${username}» في ملف .env`);
if (!givenPassword) console.log(`كلمة السرّ (احفظوها الآن، لن تظهر مرّة أخرى): ${password}`);
console.log('أعيدوا تشغيل npm run dev ليأخذ الخادم الحساب الجديد.');
