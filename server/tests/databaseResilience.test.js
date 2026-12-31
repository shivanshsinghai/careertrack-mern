import express from 'express';
import mongoose from 'mongoose';
// These subclasses are only exported by the driver's internal pool module.
import { PoolClearedError, PoolClearedOnNetworkError } from 'mongodb/lib/cmap/errors.js';
import request from 'supertest';
import { afterEach, expect, it, vi } from 'vitest';
import { connectDatabase } from '../src/config/db.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import router from '../src/routes/index.js';

const app = express().use('/api', router);
const health = () => request(app).get('/api/health');
const marker = 'synthetic-private-detail';
const failure = (name) => Object.assign(new Error(marker), { name, errors: [marker] });

afterEach(() => vi.restoreAllMocks());

it('skips disconnected probes, bounds pings and recovers', async () => {
  const command = vi.spyOn(mongoose.connection.db, 'command')
    .mockRejectedValueOnce(failure('MongoNetworkError'))
    .mockResolvedValueOnce({ ok: 1 });
  const state = vi.spyOn(mongoose.connection, 'readyState', 'get').mockReturnValue(0);
  const down = await health().expect(503).expect('Cache-Control', 'no-store');
  expect(down.body.data.status).toBe('unavailable');
  expect(new Date(down.body.data.timestamp).toISOString()).toBe(down.body.data.timestamp);
  expect(command).not.toHaveBeenCalled();
  state.mockReturnValue(1);
  const failed = await health().expect(503);
  expect(failed.text).not.toContain(marker);
  expect(command).toHaveBeenCalledWith({ ping: 1 }, { timeoutMS: 1000 });
  const recovered = await health().expect(200);
  expect(recovered.body.data.status).toBe('ok');
});

it('registers each listener once before connecting and logs only safe categories', async () => {
  const on = vi.spyOn(mongoose.connection, 'on').mockReturnThis();
  const connect = vi.spyOn(mongoose, 'connect').mockResolvedValue(mongoose);
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  await connectDatabase(marker);
  await connectDatabase(marker);
  for (const event of ['disconnected', 'reconnected', 'error']) {
    const listeners = on.mock.calls.filter(([name]) => name === event);
    expect(listeners).toHaveLength(1);
    expect(on.mock.invocationCallOrder[on.mock.calls.indexOf(listeners[0])])
      .toBeLessThan(connect.mock.invocationCallOrder[0]);
    if (event === 'error') listeners[0][1](failure(marker));
  }
  expect(log.mock.calls).toEqual([['MongoDB error', 'unknown']]);
});

it.each([
  ['MongoPoolClearedError', PoolClearedError],
  ['PoolClearedOnNetworkError', PoolClearedOnNetworkError],
])('redacts %s and returns 503', async (name, PoolError) => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const address = 'private.example.invalid:27017';
  const err = new PoolError({
    address,
    serverError: new Error(`mongodb://user:${marker}@${address}/test`),
  });
  expect(err.name).toBe(name);
  expect(err).toBeInstanceOf(mongoose.mongo.MongoNetworkError);
  const api = express().get('/', (_req, _res, next) => next(err)).use(errorHandler);
  const result = await request(api).get('/').expect(503);
  expect(result.body).toEqual({ success: false, message: 'Service temporarily unavailable.' });
  expect(log.mock.calls).toEqual([['MongoDB request failed', 'connectivity']]);
});

it.each([
  ['MongoServerSelectionError', 503],
  ['MongooseServerSelectionError', 503],
  ['MongoNetworkError', 503],
  ['MongoNetworkTimeoutError', 503],
  ['MongooseError', 503, 'Operation `users.find()` buffering timed out after 10000ms'],
  ['MongooseError', 500, 'unrelated buffering timed out'],
  ['MongoServerError', 500],
  ['Error', 500],
  ['JsonWebTokenError', 401],
  ['ValidationError', 400],
])('maps %s to %i', async (name, status, message) => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const err = failure(name);
  if (message) err.message = message;
  if (name === 'ValidationError') err.errors = { title: { path: 'title', message: 'Required' } };
  const api = express().get('/', (_req, _res, next) => next(err)).use(errorHandler);
  const result = await request(api).get('/').expect(status);
  if (status === 503) {
    expect(result.body).toEqual({ success: false, message: 'Service temporarily unavailable.' });
  }
  if (name === 'MongoServerError') expect(result.text).not.toContain(marker);
  expect(JSON.stringify(log.mock.calls)).not.toContain(marker);
});
