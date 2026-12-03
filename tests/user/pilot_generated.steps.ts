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
  assert.strictEqual(this.context.latestResponse.statusCode, 201);
  this.context.createdUserId = this.context.latestResponse.json().id;
});

Given('I send a request to delete my user', async function (this: ICustomWorld) {
  const id = this.context.createdUserId as string;
  assert.ok(id, 'Expected a created user id');
  this.context.latestResponse = await this.server.inject({
    method: 'DELETE',
    url: `/api/v1/users/${id}`,
  });
  assert.strictEqual(this.context.latestResponse.statusCode, 204);
});

Then('I cannot see my user in a list of all users', async function (this: ICustomWorld) {
  const response = await this.server.inject({
    method: 'GET',
    url: '/api/v1/users',
  });
  this.context.latestResponse = response;
  assert.strictEqual(response.statusCode, 200);
  const body = response.json();
  const users: Array<{ id: string; email: string }> = body.data ?? [];
  const id = this.context.createdUserId as string;
  const email = this.context.createUserDto?.email;
  assert.ok(
    !users.some((user) => user.id === id || user.email === email),
    'Deleted user should not be present in the list of users',
  );
});
