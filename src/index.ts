import type { Config } from 'payload';

import type { PluginOptions } from './types.js';

import { createPermissionsCollection } from './collections/Permissions.js';
import { createRolesCollection } from './collections/Roles.js';

export const rbac =
  (pluginOptions?: PluginOptions) =>
  (config: Config): Config => {
    const options = pluginOptions || {}
    
    if (options.enabled === false) {
      return config
    }

    if (!config.collections) {
      config.collections = []
    }

    // Add Roles and Permissions collections
    config.collections.push(createPermissionsCollection(options))
    config.collections.push(createRolesCollection(options))

    // Extend the target auth collection
    const authSlug = options.authCollectionSlug || 'users'
    const rolesSlug = options.rolesCollectionSlug || 'roles'

    const authCollection = config.collections.find(
      (collection) => collection.slug === authSlug,
    )

    if (authCollection) {
      authCollection.fields.push({
        name: 'roles',
        type: 'relationship',
        admin: {
          description: 'Roles assigned to this user.',
        },
        hasMany: true,
        relationTo: rolesSlug,
        saveToJWT: true,
      })
    } else {
      console.warn(`[rbac-plugin] Auth collection '${authSlug}' not found. Cannot inject roles field.`)
    }

    return config
  }

// Export utilities and types for consumers
export * from './types.js';
export * from './utilities/index.js';

