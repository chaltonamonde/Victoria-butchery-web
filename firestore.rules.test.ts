import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const rules = readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf-8');

test('rules use a default-deny policy and approve admins only from their UID document', () => {
  assert.match(rules, /rules_version\s*=\s*'2';/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rules, /function isAdmin\(\)/);
  assert.match(rules, /documents\/admins\/\$\(request\.auth\.uid\)/);
  assert.match(rules, /data\.role == 'admin'/);
  assert.doesNotMatch(rules, /isBootstrapAdmin|warrynpaul88@gmail\.com|allow create, update, delete: if isAdmin\(\)/);
  assert.match(rules, /match \/admins\/\{adminUid\}[\s\S]*allow list, create, update, delete: if false;/);
});

test('public products are limited to visible records and only admins can write products', () => {
  assert.match(rules, /match \/products\/\{productId\}/);
  assert.match(rules, /isAdmin\(\) \|\| resource\.data\.visible == true/);
  assert.match(rules, /allow list: if resource\.data\.visible == true;/);
  assert.match(rules, /allow list: if isAdmin\(\);/);
  assert.match(rules, /function validProduct\(data, productId\)/);
  assert.match(rules, /data\.keys\(\)\.hasOnly\(\[[\s\S]*'visible', 'sortOrder', 'updatedAt'/);
});

test('public order creation requires valid weights, server timestamps, and atomic counter/customer updates', () => {
  assert.match(rules, /function validOrderItem\(item\)/);
  assert.match(rules, /item\.kg is number && item\.kg > 0/);
  assert.match(rules, /function validPublicOrder\(data, orderId\)/);
  assert.match(rules, /data\.status == 'New'/);
  assert.match(rules, /data\.createdAt == request\.time/);
  assert.match(rules, /function orderTransactionMatches\(data, orderId\)/);
  assert.match(rules, /function publicCustomerRollupMatches\(data, customerId\)/);
  assert.match(rules, /allow get, list: if isAdmin\(\);/);
  assert.match(rules, /allow delete: if false;/);
  assert.match(rules, /request\.resource\.data\.sequence == resource\.data\.sequence/);
});

test('customer roll-up writes are transaction-bound and customer reads remain admin-only', () => {
  assert.match(rules, /match \/customers\/\{customerId\}/);
  assert.match(rules, /allow get, list: if isAdmin\(\);/);
  assert.match(rules, /publicCustomerRollupMatches\(request\.resource\.data, customerId\)/);
  assert.match(rules, /data\.orderCount == resource\.data\.orderCount \+ 1/);
});

test('customer chats are UID-isolated, rate-limited, and message documents are immutable', () => {
  assert.match(rules, /anonymousUser\(\) && request\.auth\.uid == chatId/);
  assert.match(rules, /duration\.value\(3,\s*'s'\)/);
  assert.match(rules, /getAfter\(\/databases\/\$\(database\)\/documents\/chats\/\$\(chatId\)\)/);
  assert.match(rules, /lastMessageId/);
  assert.match(rules, /allow update, delete: if false;/);
});
