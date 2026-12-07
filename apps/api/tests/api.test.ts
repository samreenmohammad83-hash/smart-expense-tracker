import request from 'supertest';
import { app } from '../src/app';
import { categorize } from '../src/utils/categorize';

describe('Smart Expense Tracker API', () => {
  it('rejects invalid registration input', async () => {
    const response = await request(app).post('/auth/register').send({ email: 'not-an-email', password: 'x', name: 'A' });
    expect(response.status).toBe(400);
  });
  it('auto-categorizes known descriptions', () => {
    const categories = [{ id: 'food-id', name: 'Food', type: 'EXPENSE' as const }, { id: 'travel-id', name: 'Transport', type: 'EXPENSE' as const }];
    expect(categorize('Uber to office', 'EXPENSE', categories)).toBe('travel-id');
    expect(categorize('Zomato order', 'EXPENSE', categories)).toBe('food-id');
  });
  it('requires auth for protected endpoints', async () => {
    const response = await request(app).get('/transactions');
    expect(response.status).toBe(401);
  });
  it('serves health check', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });
});
