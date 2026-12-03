import assert from 'node:assert';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import type { ICustomWorld } from '../support/custom-world.ts';

Given('user profile data', function (this: ICustomWorld, table: DataTable) {
  const [userData] = table.hashes();
  assert.ok(userData, 'Expected user profile data in the table');
  this.context.createUserDto = userData;
});

When('I send a request to create a user', async function (this: ICustomWorld) {
  const response = await this.server.inject({
    method: 'POST',
    url: '/api/v1/users',
    payload: this.context.createUserDto,
  });
  this.context.latestResponse = response;
  assert.strictEqual(response.statusCode, 201, response.body);
  const { id } = response.json<{ id: string }>();
  this.context.userId = id;
});

When('I send a request to delete my user', async function (this: ICustomWorld) {
  const userId = this.context.userId as string | undefined;
  assert.ok(userId, 'Expected a created user id');
  const response = await this.server.inject({
    method: 'DELETE',
    url: `/api/v1/users/${userId}`,
  });
  this.context.latestResponse = response;
  assert.strictEqual(response.statusCode, 204, response.body);
});

Then(
  'I cannot see my user in the first page of the user list',
  async function (this: ICustomWorld) {
    const response = await this.server.inject({
      method: 'GET',
      url: '/api/v1/users',
    });
    this.context.latestResponse = response;
    assert.strictEqual(response.statusCode, 200, response.body);
    const body = response.json<{ data?: { id?: string; email?: string }[] }>();
    const users = body.data ?? [];
    const userId = this.context.userId as string | undefined;
    const email = this.context.createUserDto?.email;
    const found = users.find((user) => user.id === userId || user.email === email);
    assert.strictEqual(found, undefined, 'Deleted user should not be listed');
  },
);
