import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  list,
  type ListResult,
} from 'firebase/storage';
import { storage } from './config';

export interface UploadedFile {
  url: string;
  fileName: string;
  timestamp: Date;
  size: number;
  contentType: string;
}

/**
 * Sube un archivo a Firebase Storage
 * @param customerId ID del cliente
 * @param serviceOrderId ID de la orden de servicio
 * @param file Archivo a subir
 * @returns Promise con la URL del archivo descargable
 */
export const uploadServicePhoto = async (
  customerId: string,
  serviceOrderId: string,
  file: File
): Promise<UploadedFile> => {
  try {
    // Ruta: serviceOrders/{customerId}/{serviceOrderId}/{timestamp}-{fileName}
    const timestamp = new Date().getTime();
    const fileName = `${timestamp}-${file.name}`;
    const storagePath = `serviceOrders/${customerId}/${serviceOrderId}/${fileName}`;

    const storageRef = ref(storage, storagePath);

    // Subir archivo
    await uploadBytes(storageRef, file);

    // Obtener URL de descarga
    const downloadURL = await getDownloadURL(storageRef);

    return {
      url: downloadURL,
      fileName: file.name,
      timestamp: new Date(),
      size: file.size,
      contentType: file.type,
    };
  } catch (error) {
    console.error('Error uploading file to Storage:', error);
    throw error;
  }
};

/**
 * Obtiene la lista de archivos en una carpeta de orden de servicio
 * @param customerId ID del cliente
 * @param serviceOrderId ID de la orden de servicio
 * @returns Promise con lista de archivos
 */
export const listServicePhotos = async (
  customerId: string,
  serviceOrderId: string
): Promise<ListResult> => {
  try {
    const storagePath = `serviceOrders/${customerId}/${serviceOrderId}/`;
    const listRef = ref(storage, storagePath);
    return list(listRef);
  } catch (error) {
    console.error('Error listing files from Storage:', error);
    throw error;
  }
};

/**
 * Elimina un archivo de Firebase Storage
 * @param customerId ID del cliente
 * @param serviceOrderId ID de la orden de servicio
 * @param fileName Nombre del archivo a eliminar
 */
export const deleteServicePhoto = async (
  customerId: string,
  serviceOrderId: string,
  fileName: string
): Promise<void> => {
  try {
    const storagePath = `serviceOrders/${customerId}/${serviceOrderId}/${fileName}`;
    const storageRef = ref(storage, storagePath);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('Error deleting file from Storage:', error);
    throw error;
  }
};

/**
 * Genera una URL de descarga para un archivo existente
 * @param customerId ID del cliente
 * @param serviceOrderId ID de la orden de servicio
 * @param fileName Nombre del archivo
 */
export const getPhotoDownloadURL = async (
  customerId: string,
  serviceOrderId: string,
  fileName: string
): Promise<string> => {
  try {
    const storagePath = `serviceOrders/${customerId}/${serviceOrderId}/${fileName}`;
    const storageRef = ref(storage, storagePath);
    return getDownloadURL(storageRef);
  } catch (error) {
    console.error('Error getting download URL:', error);
    throw error;
  }
};
