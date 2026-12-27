import type { Payload } from 'payload';

import config from '@payload-config';
import { getPayload } from 'payload';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

let payload: Payload

afterAll(async () => {
  await payload.destroy()
})

beforeAll(async () => {
  payload = await getPayload({ config })
})

describe('Plugin integration tests', () => {
  test('plugin creates roles and permissions collections', () => {
    expect((payload.collections as any)['roles']).toBeDefined()
    expect((payload.collections as any)['permissions']).toBeDefined()
  })

  test('plugin injects roles field into users collection', () => {
    const usersCollection = (payload.collections as any)['users'].config
    const rolesField = usersCollection.fields.find(
      (f: any) => 'name' in f && f.name === 'roles'
    )
    
    expect(rolesField).toBeDefined()
    if (rolesField && 'type' in rolesField) {
      expect(rolesField.type).toBe('relationship')
      expect(rolesField.relationTo).toBe('roles')
    }
  })
})

test('bulk permissions grant reads only to users with a populated role', async () => {
  await payload.create({
    collection: 'permissions',
    data: { type: 'bulk', collectionName: 'posts', create: true, read: true },
  })
  const { docs } = await payload.find({ collection: 'permissions' })
  expect(docs.map(({ name }) => name).sort()).toEqual(['posts:create', 'posts:read'])
  const role = await payload.create({
    collection: 'roles',
    data: { name: 'author', permissions: docs.map(({ id }) => id) },
  })
  const author = await payload.create({
    collection: 'users',
    data: { email: 'author@example.com', password: 'test-password', roles: [role.id] },
    depth: 2,
    overrideAccess: true,
  })
  const user = { ...author, collection: 'users' as const }
  const post = await payload.create({ collection: 'posts', data: {}, overrideAccess: false, user })
  const result = await payload.find({ collection: 'posts', overrideAccess: false, user })
  expect(result.docs.map(({ id }) => id)).toEqual([post.id])
  await expect(payload.find({ collection: 'posts', overrideAccess: false })).rejects.toMatchObject({
    status: 403,
  })
})
