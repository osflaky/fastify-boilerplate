import assert from 'node:assert';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import type { ICustomWorld } from '../support/custom-world.ts';

Given('user profile data', function (this: ICustomWorld, table: DataTable) {
  const [userData] = table.hashes();
  assert.ok(userData, 'User profile data table must contain at least one row');
  this.context.createUserDto = userData;
});

When('I send a request to create a user', async function (this: ICustomWorld) {
  this.context.latestResponse = await this.server.inject({
    method: 'POST',
    url: '/api/v1/users',
    payload: this.context.createUserDto,
  });
});

Then('I receive a user ID of type string', function (this: ICustomWorld) {
  const response = this.context.latestResponse;
  assert.ok(response, 'No response was received');
  assert.strictEqual(response.statusCode, 201);
  const body = response.json() as { id: unknown };
  assert.strictEqual(typeof body.id, 'string');
});

Then(
  'I can see my user in the first page of the user list',
  async function (this: ICustomWorld) {
    const response = await this.server.inject({
      method: 'GET',
      url: '/api/v1/users',
    });
    assert.strictEqual(response.statusCode, 200);
    const body = response.json() as { data?: Array<Record<string, unknown>> };
    const users = body.data ?? [];
    const email = this.context.createUserDto?.email;
    assert.ok(
      users.some((user) => user.email === email),
      `User with email ${email} not found in the first page of the user list`,
    );
  },
);
