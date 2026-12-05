import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const r = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
// Local/demo mode: set a strong JWT_SECRET in server/.env before deployment.
const JWT_SECRET = process.env.JWT_SECRET || 'lifelink-local-demo-secret-change-before-deploy';

async function readUsers() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(USERS_FILE, 'utf8');
    const users = JSON.parse(raw);
    return Array.isArray(users) ? users : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}
async function writeUsers(users) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}
function createToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}
function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, bloodGroup: user.bloodGroup || null };
}

r.post('/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const role = ['requester', 'donor'].includes(req.body.role) ? req.body.role : 'requester';
    const bloodGroup = req.body.bloodGroup;
    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) {
      return res.status(400).json({ message: 'Enter a valid name and email, and a password with at least 8 characters.' });
    }
    if (role === 'donor' && !['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].includes(bloodGroup)) {
      return res.status(400).json({ message: 'Please select a valid blood group.' });
    }
    const users = await readUsers();
    if (users.some(user => user.email === email)) {
      return res.status(409).json({ message: 'This email is already registered. Please sign in.' });
    }
    const user = {
      id: randomUUID(), name, email,
      passwordHash: await bcrypt.hash(password, 12),
      role,
      ...(role === 'donor' ? { bloodGroup } : {}),
      consentToAlerts: req.body.consentToAlerts === true,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    await writeUsers(users);
    return res.status(201).json({ token: createToken(user), user: publicUser(user), storage: 'local-json' });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ message: 'Could not save your account locally. Check server folder permissions and try again.' });
  }
});

r.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const users = await readUsers();
    const user = users.find(item => item.email === email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    return res.json({ token: createToken(user), user: publicUser(user), storage: 'local-json' });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Unable to sign in right now. Please try again.' });
  }
});

export default r;
