import { PrismaClient, Role } from '@prisma/client';
import { PasswordService } from '../src/utils/password';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create default permissions
  const permissions = [
    // User management permissions
    { name: 'manage_users', description: 'Manage users', resource: 'users', action: 'create' },
    { name: 'read_users', description: 'Read user information', resource: 'users', action: 'read' },
    { name: 'update_users', description: 'Update user information', resource: 'users', action: 'update' },
    { name: 'delete_users', description: 'Delete users', resource: 'users', action: 'delete' },
    
    // Role management permissions
    { name: 'manage_roles', description: 'Manage roles', resource: 'roles', action: 'create' },
    { name: 'read_roles', description: 'Read roles', resource: 'roles', action: 'read' },
    { name: 'update_roles', description: 'Update roles', resource: 'roles', action: 'update' },
    { name: 'delete_roles', description: 'Delete roles', resource: 'roles', action: 'delete' },
    
    // Permission management permissions
    { name: 'manage_permissions', description: 'Manage permissions', resource: 'permissions', action: 'create' },
    { name: 'read_permissions', description: 'Read permissions', resource: 'permissions', action: 'read' },
    { name: 'update_permissions', description: 'Update permissions', resource: 'permissions', action: 'update' },
    { name: 'delete_permissions', description: 'Delete permissions', resource: 'permissions', action: 'delete' },
    
    // Content management permissions
    { name: 'create_content', description: 'Create content', resource: 'content', action: 'create' },
    { name: 'read_content', description: 'Read content', resource: 'content', action: 'read' },
    { name: 'update_content', description: 'Update content', resource: 'content', action: 'update' },
    { name: 'delete_content', description: 'Delete content', resource: 'content', action: 'delete' },
  ];

  console.log('Creating permissions...');
  const createdPermissions = await Promise.all(
    permissions.map(permission =>
      prisma.permission.upsert({
        where: { resource_action: { resource: permission.resource, action: permission.action } },
        update: permission,
        create: permission,
      })
    )
  );
  console.log(`✅ Created ${createdPermissions.length} permissions`);

  // Create default roles with permissions
  console.log('Creating roles...');

  // Admin role - gets all permissions
  const adminRole = await prisma.rolePermission.createMany({
    data: createdPermissions.map(permission => ({
      role: Role.ADMIN,
      permissionId: permission.id,
    })),
  });
  console.log(`✅ Admin role created with ${createdPermissions.length} permissions`);

  // Manager role - gets content management and user read permissions
  const managerPermissions = createdPermissions.filter(p => 
    p.resource === 'content' || 
    (p.resource === 'users' && p.action === 'read') ||
    (p.resource === 'roles' && p.action === 'read') ||
    (p.resource === 'permissions' && p.action === 'read')
  );

  const managerRole = await prisma.rolePermission.createMany({
    data: managerPermissions.map(permission => ({
      role: Role.MANAGER,
      permissionId: permission.id,
    })),
  });
  console.log(`✅ Manager role created with ${managerPermissions.length} permissions`);

  // User role - gets content read permissions
  const userPermissions = createdPermissions.filter(p => 
    p.resource === 'content' && p.action === 'read'
  );

  const userRole = await prisma.rolePermission.createMany({
    data: userPermissions.map(permission => ({
      role: Role.USER,
      permissionId: permission.id,
    })),
  });
  console.log(`✅ User role created with ${userPermissions.length} permissions`);

  // Guest role - gets no permissions
  // No permissions needed for guest role

  // Create default admin user
  const adminPassword = await PasswordService.hashPassword('Admin123!');
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      username: 'admin',
      password: adminPassword,
      firstName: 'System',
      lastName: 'Admin',
      role: Role.ADMIN,
      isActive: true,
      isEmailVerified: true,
    },
  });
  console.log(`✅ Admin user created: ${adminUser.email}`);

  // Create default manager user
  const managerPassword = await PasswordService.hashPassword('Manager123!');
  const managerUser = await prisma.user.create({
    data: {
      email: 'manager@example.com',
      username: 'manager',
      password: managerPassword,
      firstName: 'John',
      lastName: 'Manager',
      role: Role.MANAGER,
      isActive: true,
      isEmailVerified: true,
    },
  });
  console.log(`✅ Manager user created: ${managerUser.email}`);

  // Create default regular user
  const userPassword = await PasswordService.hashPassword('User123!');
  const regularUser = await prisma.user.create({
    data: {
      email: 'user@example.com',
      username: 'user',
      password: userPassword,
      firstName: 'Jane',
      lastName: 'Doe',
      role: Role.USER,
      isActive: true,
      isEmailVerified: true,
    },
  });
  console.log(`✅ Regular user created: ${regularUser.email}`);

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });