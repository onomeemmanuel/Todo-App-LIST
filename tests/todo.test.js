const request = require('supertest');
const app = require('../app');

// Basic todo tests - simplified for demo
describe('Todo routes', () => {
  it('should redirect anonymous user to login', async () => {
    const response = await request(app).get('/todo/');
    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/auth/login');
  });
});
