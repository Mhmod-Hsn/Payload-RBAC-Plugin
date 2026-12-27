import { mongooseAdapter } from '@payloadcms/db-mongodb';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import path from 'path';
import { buildConfig } from 'payload';
import { checkPermission, hasPermission, rbac } from 'payload-rbac-plugin';
import { fileURLToPath } from 'url';

import { testEmailAdapter } from './helpers/testEmailAdapter';
import { seed } from './seed';

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (!process.env.ROOT_DIR) {
  process.env.ROOT_DIR = dirname
}

const buildConfigWithMemoryDB = async () => {
  if (process.env.NODE_ENV === 'test') {
    const memoryDB = await MongoMemoryReplSet.create({
      replSet: {
        count: 3,
        dbName: 'payloadmemory',
      },
    })

    process.env.DATABASE_URL = `${memoryDB.getUri()}&retryWrites=true`
  }

  return buildConfig({
    admin: {
      importMap: {
        baseDir: path.resolve(dirname),
      },
    },
    collections: [
      {
        slug: 'posts',
        access: {
          create: checkPermission('posts:create'),
          delete: checkPermission('posts:delete'),
          read: checkPermission('posts:read'),
          update: checkPermission('posts:update'),
        },
        fields: [],
      },
      {
        slug: "media",
        access: {
          create: checkPermission('media:create'),
          delete: checkPermission('media:delete'),
          read: checkPermission('media:read'),
          update: checkPermission('media:update'),
        },
        fields: [],
        upload: {
          staticDir: path.resolve(dirname, 'media'),
        },
      },
      {
        slug:"users",
        access: {
          create: checkPermission('users:create'),
          delete: checkPermission('users:delete'),
          read: checkPermission('users:read'),
          update: checkPermission('users:update'),
        },
        auth: true,
        fields: [],
      },
    ],
    db: mongooseAdapter({
      ensureIndexes: true,
      url: process.env.DATABASE_URL || '',
    }),
    editor: lexicalEditor(),
    email: testEmailAdapter,
    onInit: async (payload) => {
      await seed(payload)
    },
    plugins: [
      rbac({
        enabled: true,
        hidePermissions: ({ user }) => !hasPermission(user, 'access:permissions'),
        hideRoles: ({ user }) => !hasPermission(user, 'access:roles'),
      }),
    ],
    secret: process.env.PAYLOAD_SECRET || 'test-secret_key',
    typescript: {
      outputFile: path.resolve(dirname, 'payload-types.ts'),
    },
  })
}

export default buildConfigWithMemoryDB()
