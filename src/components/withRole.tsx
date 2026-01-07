import React from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import type { ViewKey } from '@/firebase/permissions';

interface WithRoleOptions {
  requiredView: ViewKey;
  requiredAction?: string;
  fallback?: React.ComponentType<{ missingView: ViewKey }>;
}

/**
 * Higher Order Component para proteger rutas basadas en permisos de rol
 * 
 * Uso:
 * const ProtectedView = withRole(MyView, { requiredView: 'inventory' });
 */
export const withRole = <P extends object>(
  Component: React.ComponentType<P>,
  options: WithRoleOptions
): React.FC<P> => {
  return function WithRoleComponent(props: P) {
    const { role, loading, canAccessView } = usePermissions();

    if (loading) {
      return (
        <div className="flex justify-center items-center min-h-screen">
          <div className="text-center">
            <p className="text-gray-600">Verificando permisos...</p>
          </div>
        </div>
      );
    }

    if (!role) {
      return (
        <div className="flex justify-center items-center min-h-screen">
          <div className="text-center">
            <p className="text-gray-600">No autorizado</p>
          </div>
        </div>
      );
    }

    if (!canAccessView(options.requiredView)) {
      const FallbackComponent = options.fallback;
      if (FallbackComponent) {
        return <FallbackComponent missingView={options.requiredView} />;
      }

      return (
        <div className="flex justify-center items-center min-h-screen bg-gray-50">
          <div className="text-center">
            <div className="mb-4">
              <div className="text-6xl font-bold text-gray-300 mb-2">403</div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Acceso Denegado</h1>
              <p className="text-gray-600">
                Tu rol ({role}) no tiene permiso para acceder a esta sección.
              </p>
            </div>
            <div className="mt-6 text-sm text-gray-500">
              Contacta con tu administrador si crees que esto es un error.
            </div>
          </div>
        </div>
      );
    }

    return <Component {...props} />;
  };
};

export default withRole;
