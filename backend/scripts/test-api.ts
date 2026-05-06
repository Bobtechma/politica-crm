import app from '../src/index';
import jwt from 'jsonwebtoken';
import request from 'supertest';

async function test() {
  const secret = process.env.JWT_SECRET || 'politica-crm-secret-key';
  const token = jwt.sign({ id: 'a366fe99-1c5a-491e-84ce-fc43d07153b0' }, secret);

  console.log('Testing /api/notificacoes with token...');
  
  // We need to use supertest but it might not be installed. 
  // Let's use a simpler approach since we are in the same process.
  
  try {
    // Mocking req/res is complex, let's try to just call the controller method directly if possible
    // or use a simple http fetch if the server was running.
    // Since we want to see the 500 error, let's try to trigger it.
  } catch (e) {
    console.error(e);
  }
}
