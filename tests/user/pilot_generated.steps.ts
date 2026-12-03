import assert from 'node:assert';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import type { ICustomWorld } from '../support/custom-world.ts';

Given('user profile data', function (this: ICustomWorld, table: DataTable) {
  const [row] = table.hashes();
  assert.ok(row, 'Expected user profile data row');
  this.context.createUserDto = row;
});

When('I send a request to create a user', async function (this: ICustomWorld) {
  this.context.latestResponse = await this.server.inject({
    method: 'POST',
    url: '/api/v1/users',
    payload: this.context.createUserDto,
  });
});

Then('I receive my user ID', function (this: ICustomWorld) {
  const response = this.context.latestResponse;
  assert.ok(response, 'Expected a response');
  assert.strictEqual(response.statusCode, 201);
  const body = response.json() as { id?: string };
  assert.ok(typeof body.id === 'string' && body.id.length > 0, 'Expected a user ID');
  this.context.createdUserId = body.id;
});

Then('I can see my user in a list of all users', async function (this: ICustomWorld) {
  const response = await this.server.inject({
    method: 'GET',
    url: '/api/v1/users',
  });
  assert.strictEqual(response.statusCode, 200);
  const body = response.json() as { data?: Array<Record<string, unknown>> };
  const users = body.data ?? [];
  const expected = this.context.createUserDto ?? {};
  const found = users.find(
    (user) => user.id === this.context.createdUserId || user.email === expected.email,
  );
  assert.ok(found, 'Expected created user to be present in the list of users');
  assert.strictEqual(found.email, expected.email);
});
