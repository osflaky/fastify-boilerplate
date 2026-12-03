import assert from 'node:assert';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import type { ICustomWorld } from '../support/custom-world.ts';

Given('user profile data', function (this: ICustomWorld, table: DataTable) {
  const [row] = table.hashes();
  assert.ok(row, 'Expected at least one row of user profile data');
  this.context.createUserDto = row;
});

When('I send a request to create a user', async function (this: ICustomWorld) {
  this.context.latestResponse = await this.server.inject({
    method: 'POST',
    url: '/api/v1/users',
    payload: this.context.createUserDto,
  });
});

Then(
  'I receive an error {string} with status code {int}',
  function (this: ICustomWorld, errorMessage: string, statusCode: number) {
    const response = this.context.latestResponse;
    assert.ok(response, 'Expected a response to have been received');
    assert.strictEqual(response.statusCode, statusCode);
    const body = response.json();
    assert.strictEqual(body.error, errorMessage);
  },
);
