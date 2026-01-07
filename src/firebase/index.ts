export { auth, db, default as app } from './config';
export { inventoryService, type Product, type ProductType, type ToolStatus } from './inventoryService';
export { customersService, type Customer, type ContactInfo, type InstalledEquipment, type GeoLocation } from './customersService';
export { quoteService, type Quote, type QuoteItem, type QuoteStatus, type InstalledEquipmentRecord } from './quoteService';
export { serviceOrderService, type ServiceOrder, type ServiceOrderStatus, type ServiceOrderTool, type ServicePhotoEvidence } from './serviceOrderService';
export { uploadServicePhoto, deleteServicePhoto, listServicePhotos, getPhotoDownloadURL, type UploadedFile } from './storageService';
export { generateQuotePDF, generateServiceOrderPDF } from './pdfService';
export {
  initializeOfflinePersistence,
  getSyncState,
  onSyncStateChange,
  type SyncState,
} from './offlineService';
export { seedInventoryData } from './seedData';
export { seedCustomersData } from './customersSeedData';
export {
  createUserWithRole,
  getUserProfile,
  loginWithProfile,
  logout,
  onAuthStateChangedWithProfile,
  updateUserRole,
  getAllUsers,
} from './authService';
export {
  type UserRole,
  type UserProfile,
  type ViewKey,
  type ActionKey,
  ROLE_PERMISSIONS,
  ROLE_ACCESSIBLE_VIEWS,
  hasPermission,
  canAccessView,
} from './permissions';
