import React, { useState, useEffect } from 'react';
import { DetailsList, SelectionMode, Dropdown, PrimaryButton } from '@fluentui/react';
import type { IColumn } from '@fluentui/react';
import type { IDropdownOption } from '@fluentui/react';
import { PermissionGate } from '@/components';
import { getAllUsers, updateUserRole } from '@/firebase';
import type { UserProfile, UserRole } from '@/firebase/permissions';

const roleOptions: IDropdownOption[] = [
  { key: 'ADMIN', text: 'Administrador' },
  { key: 'VENTAS', text: 'Ventas' },
  { key: 'TÉCNICO', text: 'Técnico' },
];

export const UsersManagement: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<Record<string, UserRole>>({});

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const allUsers = await getAllUsers();
        setUsers(allUsers);
        
        // Inicializar roles seleccionados
        const rolesMap: Record<string, UserRole> = {};
        allUsers.forEach(user => {
          rolesMap[user.uid] = user.role;
        });
        setSelectedRoles(rolesMap);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar usuarios');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleRoleChange = (userId: string, role: UserRole) => {
    setSelectedRoles(prev => ({ ...prev, [userId]: role }));
  };

  const handleSaveRole = async (userId: string) => {
    try {
      const newRole = selectedRoles[userId];
      await updateUserRole(userId, newRole);
      
      // Actualizar lista de usuarios
      setUsers(prev =>
        prev.map(user => user.uid === userId ? { ...user, role: newRole } : user)
      );
    } catch (err) {
      alert('Error al actualizar rol: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const columns: IColumn[] = [
    {
      key: 'displayName',
      name: 'Nombre',
      fieldName: 'displayName',
      minWidth: 150,
      maxWidth: 200,
      isResizable: true,
    },
    {
      key: 'email',
      name: 'Email',
      fieldName: 'email',
      minWidth: 200,
      maxWidth: 280,
      isResizable: true,
    },
    {
      key: 'role',
      name: 'Rol',
      minWidth: 150,
      maxWidth: 200,
      isResizable: true,
      onRender: (item: UserProfile) => (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <Dropdown
            selectedKey={selectedRoles[item.uid]}
            onChange={(_, option) => {
              if (option) {
                handleRoleChange(item.uid, option.key as UserRole);
              }
            }}
            options={roleOptions}
            styles={{ root: { minWidth: '150px' } }}
          />
          {selectedRoles[item.uid] !== item.role && (
            <PrimaryButton
              text="Guardar"
              onClick={() => handleSaveRole(item.uid)}
              styles={{ root: { minWidth: '80px', height: '32px' } }}
            />
          )}
        </div>
      ),
    },
    {
      key: 'createdAt',
      name: 'Creado',
      minWidth: 140,
      maxWidth: 160,
      isResizable: true,
      onRender: (item: UserProfile) => (
        <span>{new Date(item.createdAt).toLocaleDateString('es-MX')}</span>
      ),
    },
  ];

  return (
    <PermissionGate view="dashboard" action="read">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Gestión de Usuarios</h2>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {loading ? (
          <p className="text-gray-600">Cargando usuarios...</p>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <DetailsList
              items={users}
              columns={columns}
              selectionMode={SelectionMode.none}
              isHeaderVisible={true}
            />
          </div>
        )}
      </div>
    </PermissionGate>
  );
};

export default UsersManagement;
