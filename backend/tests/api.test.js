import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { BloodRequest } from '../src/models/BloodRequest.js';
import { Report } from '../src/models/Report.js';
import { Notification } from '../src/models/Notification.js';
import { filterAndSortDonors } from '../src/utils/matching.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/bloodconnect_test';

let server;
let baseUrl;
let donorToken;
let requesterToken;
let adminToken;
let createdRequestId;

async function apiFetch(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json();
  return { status: res.status, body };
}

before(async () => {
  await mongoose.connect(TEST_MONGO_URI);
  await Promise.all([
    User.deleteMany({}),
    BloodRequest.deleteMany({}),
    Report.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await new Promise((resolve) => server.close(resolve));
});

test('Core matching logic filters by blood group, availability, and sorts nearest-to-farthest', () => {
  const sampleDonors = [
    { name: 'Far Available', bloodType: 'O+', isAvailable: true, isActive: true, location: { lat: 28.9, lng: 77.7 } },
    { name: 'Unavailable', bloodType: 'O+', isAvailable: false, isActive: true, location: { lat: 28.67, lng: 77.45 } },
    { name: 'Wrong Blood', bloodType: 'A+', isAvailable: true, isActive: true, location: { lat: 28.67, lng: 77.45 } },
    { name: 'Near Available', bloodType: 'O+', isAvailable: true, isActive: true, location: { lat: 28.67, lng: 77.45 } },
  ];

  const results = filterAndSortDonors(sampleDonors, {
    bloodType: 'O+',
    location: { lat: 28.6692, lng: 77.4538 },
    radiusKm: 100,
    onlyAvailable: true,
    compatibleMode: false,
  });

  assert.equal(results.length, 2);
  assert.equal(results[0].donor.name, 'Near Available');
  assert.equal(results[1].donor.name, 'Far Available');
});

test('Register, login, and role-based access control', async () => {
  const regDonor = await apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test Donor',
      email: 'testdonor@example.com',
      phone: '+91-9999999991',
      password: 'password123',
      role: 'donor',
      bloodType: 'O+',
      location: { lat: 28.6692, lng: 77.4538, address: 'Indirapuram', city: 'Ghaziabad', state: 'UP', pincode: '201014', country: 'India' },
    }),
  });
  assert.equal(regDonor.status, 201);
  assert.ok(regDonor.body.data.token);
  donorToken = regDonor.body.data.token;

  const regRequester = await apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test Requester',
      email: 'testreq@example.com',
      phone: '+91-9999999992',
      password: 'password123',
      role: 'recipient',
      bloodType: 'O+',
    }),
  });
  assert.equal(regRequester.status, 201);
  requesterToken = regRequester.body.data.token;

  // Unauthorized user cannot access admin dashboard endpoints
  const unauthAdmin = await apiFetch('/api/admin/stats', {
    headers: { Authorization: `Bearer ${donorToken}` },
  });
  assert.equal(unauthAdmin.status, 403);
});

test('Privacy: public donor listing masks phone numbers', async () => {
  const donorsRes = await apiFetch('/api/donors?bloodType=O%2B');
  assert.equal(donorsRes.status, 200);
  assert.equal(donorsRes.body.data.items.length, 1);
  assert.equal(donorsRes.body.data.items[0].phone, 'Shared on donor consent');
});

test('Request creation, donor response with consent, status updates, and admin moderation', async () => {
  const createRes = await apiFetch('/api/requests', {
    method: 'POST',
    headers: { Authorization: `Bearer ${requesterToken}` },
    body: JSON.stringify({
      bloodType: 'O+',
      unitsNeeded: 2,
      urgency: 'urgent',
      hospitalName: 'Yashoda Hospital',
      hospitalAddress: 'Kaushambi, Ghaziabad',
      location: { lat: 28.6416, lng: 77.3228, address: 'Kaushambi', city: 'Ghaziabad', state: 'UP', pincode: '201010', country: 'India' },
    }),
  });

  assert.equal(createRes.status, 201);
  createdRequestId = createRes.body.data.id;
  assert.equal(createRes.body.data.matchedDonors.length, 1);
  // Before donor consents, phone must not be exposed
  assert.equal(createRes.body.data.matchedDonors[0].donorPhone, 'Shared on donor consent');

  // Donor responds interested WITH contact consent
  const respondRes = await apiFetch(`/api/requests/${createdRequestId}/respond`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${donorToken}` },
    body: JSON.stringify({ response: 'interested', shareContact: true }),
  });
  assert.equal(respondRes.status, 200);
  assert.equal(respondRes.body.data.status, 'in-progress');

  // Requester can now see donor phone because donor consented
  const detailRes = await apiFetch(`/api/requests/${createdRequestId}`, {
    headers: { Authorization: `Bearer ${requesterToken}` },
  });
  assert.equal(detailRes.status, 200);
  assert.equal(detailRes.body.data.matchedDonors[0].donorPhone, '+91-9999999991');

  // Requester closes request as completed
  const statusRes = await apiFetch(`/api/requests/${createdRequestId}/status`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${requesterToken}` },
    body: JSON.stringify({ status: 'completed' }),
  });
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.body.data.status, 'completed');

  // Report misuse & Admin moderation
  const reportRes = await apiFetch('/api/reports', {
    method: 'POST',
    headers: { Authorization: `Bearer ${donorToken}` },
    body: JSON.stringify({ targetType: 'request', targetId: createdRequestId, reason: 'duplicate', description: 'Duplicate test' }),
  });
  assert.equal(reportRes.status, 201);

  // Create admin directly in DB for test verification
  const bcrypt = await import('bcryptjs');
  const hash = await bcrypt.default.hash('admin123', 10);
  await User.create({
    name: 'Admin User',
    email: 'admin@test.org',
    password: hash,
    phone: '+91-9999999999',
    role: 'admin',
    bloodType: 'AB+',
    location: { lat: 28.67, lng: 77.45, city: 'Ghaziabad' },
  });

  const adminLogin = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@test.org', password: 'admin123' }),
  });
  assert.equal(adminLogin.status, 200);
  adminToken = adminLogin.body.data.token;

  const statsRes = await apiFetch('/api/admin/stats', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(statsRes.status, 200);
  assert.equal(statsRes.body.data.openReports, 1);
});
