import { useState, useEffect } from 'react'
import './styles/globals.css'
import { DashboardView, InventoryView, ClientsView, QuotesView, MaintenanceView, ServiceOrdersView, ReportsView } from '@/views'
import { ResponsiveNavBar, FirebaseErrorBoundary, withRole } from '@/components'
import { startMaintenanceNotificationCheck } from '@/firebase/maintenanceNotificationTrigger'
import { initializeOfflinePersistence } from '@/firebase'

// Proteger vistas con permisos de rol
const ProtectedDashboard = withRole(DashboardView, { requiredView: 'dashboard' });
const ProtectedInventory = withRole(InventoryView, { requiredView: 'inventory' });
const ProtectedClients = withRole(ClientsView, { requiredView: 'clients' });
const ProtectedQuotes = withRole(QuotesView, { requiredView: 'quotes' });
const ProtectedMaintenance = withRole(MaintenanceView, { requiredView: 'maintenance' });
const ProtectedServiceOrders = withRole(ServiceOrdersView, { requiredView: 'serviceOrders' });
const ProtectedReports = withRole(ReportsView, { requiredView: 'reports' });

function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'inventory' | 'clients' | 'quotes' | 'maintenance' | 'serviceOrders' | 'reports'>('dashboard')

  // Inicializar persistencia offline y verificación de mantenimiento
  useEffect(() => {
    // Inicializar persistencia offline de Firestore
    initializeOfflinePersistence();

    // Iniciar verificación periódica de notificaciones de mantenimiento
    const stopCheck = startMaintenanceNotificationCheck(3600000); // Verificar cada 1 hora
    return () => stopCheck();
  }, []);

  return (
    <FirebaseErrorBoundary>
      <div className="min-h-screen bg-white" style={{ paddingBottom: '60px' }}>
        <ResponsiveNavBar currentView={currentView} onViewChange={setCurrentView} />
        {currentView === 'dashboard' && <ProtectedDashboard />}
        {currentView === 'inventory' && <ProtectedInventory />}
        {currentView === 'clients' && <ProtectedClients />}
        {currentView === 'quotes' && <ProtectedQuotes />}
        {currentView === 'maintenance' && <ProtectedMaintenance />}
        {currentView === 'serviceOrders' && <ProtectedServiceOrders />}
        {currentView === 'reports' && <ProtectedReports />}
      </div>
    </FirebaseErrorBoundary>
  )
}

export default App
