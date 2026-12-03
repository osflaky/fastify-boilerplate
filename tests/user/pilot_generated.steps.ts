import assert from 'node:assert';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import type { ICustomWorld } from '../support/custom-world.ts';

Given('user profile data', function (this: ICustomWorld, dataTable: DataTable) {
  const [userData] = dataTable.hashes();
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
  assert.strictEqual(response.statusCode, 201);
  const body = response.json() as { id: string };
  assert.ok(body.id, 'Expected created user id in response');
  this.context.userId = body.id;
});

When('I send a request to delete my user', async function (this: ICustomWorld) {
  const userId = this.context.userId as string;
  assert.ok(userId, 'Expected a created user id');
  const response = await this.server.inject({
    method: 'DELETE',
    url: `/api/v1/users/${userId}`,
  });
  this.context.latestResponse = response;
  assert.strictEqual(response.statusCode, 204);
});

Then(
  'I cannot see my user ID in the first page of the users list',
  async function (this: ICustomWorld) {
    const userId = this.context.userId as string;
    const response = await this.server.inject({
      method: 'GET',
      url: '/api/v1/users',
    });
    this.context.latestResponse = response;
    assert.strictEqual(response.statusCode, 200);
    const body = response.json() as { data?: { id: string }[] };
    const ids = (body.data ?? []).map((user) => user.id);
    assert.ok(!ids.includes(userId), `User ${userId} should not be in the users list`);
  },
);
