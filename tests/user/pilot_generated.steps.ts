import assert from 'node:assert';
import { Before, type DataTable, Given, Then, When } from '@cucumber/cucumber';
import type { ICustomWorld } from '../support/custom-world.ts';

Before({ tags: '@user' }, async function (this: ICustomWorld) {
  await this.db`TRUNCATE users`;
});

Given('user profile data', function (this: ICustomWorld, dataTable: DataTable) {
  const [userData] = dataTable.hashes();
  assert.ok(userData, 'Expected user profile data in the table');
  this.context.createUserDto = userData;
});

When('I send a request to create a user', async function (this: ICustomWorld) {
  this.context.latestResponse = await this.server.inject({
    method: 'POST',
    url: '/api/v1/users',
    payload: this.context.createUserDto,
  });
});

Then('I receive my user ID as a string', function (this: ICustomWorld) {
  const response = this.context.latestResponse;
  assert.ok(response, 'Expected a response from the create user request');
  assert.strictEqual(response.statusCode, 201, response.body);
  const body = response.json() as { id: unknown };
  assert.strictEqual(typeof body.id, 'string');
  this.context.userId = body.id;
});

Then(
  'I can see my user ID in the first page of the users list',
  async function (this: ICustomWorld) {
    const response = await this.server.inject({
      method: 'GET',
      url: '/api/v1/users',
    });
    assert.strictEqual(response.statusCode, 200, response.body);
    const body = response.json() as { data?: { id: string }[] };
    const ids = (body.data ?? []).map((user) => user.id);
    assert.ok(
      ids.includes(this.context.userId as string),
      `Expected user ID ${String(this.context.userId)} in users list: ${ids.join(', ')}`,
    );
  },
);
