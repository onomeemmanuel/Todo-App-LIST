const request = require('supertest');
const app = require('../app');

// Basic auth tests - simplified for demo
describe('Auth routes', () => {
  it('should render register page', async () => {
    const response = await request(app).get('/auth/register');
    expect(response.status).toBe(200);
  });

  it('should render login page', async () => {
    const response = await request(app).get('/auth/login');
    expect(response.status).toBe(200);
  });
});
