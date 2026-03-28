<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create Permissions
        Permission::create(['name' => 'manage apps']);
        Permission::create(['name' => 'manage channels']);
        Permission::create(['name' => 'manage rules']);
        Permission::create(['name' => 'view logs']);

        // Create Roles
        $admin = Role::create(['name' => 'admin']);
        $user = Role::create(['name' => 'user']);

        // Assign Permissions to Roles
        $admin->givePermissionTo(Permission::all());
        $user->givePermissionTo([
            'manage apps',
            'manage channels',
            'manage rules'
        ]);
    }
}
