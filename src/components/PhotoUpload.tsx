import React, { useState, type ChangeEvent } from 'react';
import { Upload, Trash2, Image as ImageIcon } from 'lucide-react';
import type { ServicePhotoEvidence } from '@/firebase';

interface PhotoUploadProps {
  onPhotoSelect: (file: File) => void;
  onPhotoRemove?: (fileName: string) => void;
  photos?: ServicePhotoEvidence[];
  isLoading?: boolean;
  maxPhotos?: number;
  disabled?: boolean;
}

export const PhotoUpload: React.FC<PhotoUploadProps> = ({
  onPhotoSelect,
  onPhotoRemove,
  photos = [],
  isLoading = false,
  maxPhotos = 3,
  disabled = false,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const remainingPhotos = maxPhotos - photos.length;
  const canAddMore = remainingPhotos > 0 && !disabled;

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (canAddMore) {
      setDragActive(e.type === 'dragenter' || e.type === 'dragover');
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (canAddMore && e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        handleFileSelect(file);
      }
    }
  };

  const handleFileSelect = (file: File) => {
    // Crear preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Pasar archivo al padre
    onPhotoSelect(file);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleFileSelect(file);
    }
    // Limpiar input
    e.target.value = '';
  };

  return (
    <div style={{ marginTop: '16px' }}>
      <div style={{ marginBottom: '12px' }}>
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: '600',
          color: '#1F2937',
          marginBottom: '4px',
        }}>
          Evidencias Fotográficas
        </label>
        <p style={{
          fontSize: '12px',
          color: '#6B7280',
          margin: '0',
        }}>
          {remainingPhotos} fotos disponibles (máximo {maxPhotos})
        </p>
      </div>

      {/* Zona de carga */}
      {canAddMore && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          style={{
            border: dragActive ? '2px dashed #005A9E' : '2px dashed #E5E7EB',
            borderRadius: '8px',
            padding: '20px',
            textAlign: 'center',
            cursor: canAddMore ? 'pointer' : 'not-allowed',
            backgroundColor: dragActive ? '#EFF6FF' : '#F9FAFB',
            transition: 'all 0.2s ease',
            marginBottom: '16px',
            opacity: disabled ? 0.5 : 1,
          }}
        >
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleInputChange}
            disabled={disabled || isLoading}
            style={{ display: 'none' }}
            id="photo-input"
          />
          <label
            htmlFor="photo-input"
            style={{
              cursor: canAddMore && !disabled ? 'pointer' : 'not-allowed',
              display: 'block',
            }}
          >
            <Upload size={32} style={{ color: '#005A9E', margin: '0 auto 12px' }} />
            <p style={{
              margin: '8px 0 4px 0',
              color: '#1F2937',
              fontWeight: '500',
              fontSize: '14px',
            }}>
              Arrastra una foto aquí o haz clic
            </p>
            <p style={{
              margin: '0',
              color: '#6B7280',
              fontSize: '12px',
            }}>
              Soporta JPG, PNG, WebP
            </p>
          </label>
        </div>
      )}

      {/* Preview de foto seleccionada */}
      {preview && (
        <div style={{
          marginBottom: '16px',
          padding: '12px',
          backgroundColor: '#F9FAFB',
          borderRadius: '8px',
          border: '1px solid #E5E7EB',
        }}>
          <p style={{
            margin: '0 0 8px 0',
            fontSize: '12px',
            fontWeight: '500',
            color: '#6B7280',
          }}>
            Vista previa
          </p>
          <img
            src={preview}
            alt="Preview"
            style={{
              maxWidth: '100%',
              height: '120px',
              borderRadius: '6px',
              objectFit: 'cover',
            }}
          />
        </div>
      )}

      {/* Galería de fotos subidas */}
      {photos.length > 0 && (
        <div>
          <p style={{
            margin: '12px 0 8px 0',
            fontSize: '12px',
            fontWeight: '500',
            color: '#6B7280',
          }}>
            Fotos subidas ({photos.length}/{maxPhotos})
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
            gap: '8px',
          }}>
            {photos.map((photo, index) => (
              <div
                key={index}
                style={{
                  position: 'relative',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  border: '1px solid #E5E7EB',
                  aspectRatio: '1',
                  backgroundColor: '#F9FAFB',
                }}
              >
                <img
                  src={photo.url}
                  alt={`Evidencia ${index + 1}`}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
                {onPhotoRemove && (
                  <button
                    onClick={() => onPhotoRemove(photo.fileName)}
                    disabled={disabled || isLoading}
                    style={{
                      position: 'absolute',
                      top: '4px',
                      right: '4px',
                      width: '28px',
                      height: '28px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      opacity: 0.8,
                      transition: 'opacity 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                    onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.8')}
                    title="Eliminar foto"
                  >
                    <Trash2 size={14} style={{ color: '#DC2626' }} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Estado vacío */}
      {photos.length === 0 && !preview && (
        <div style={{
          padding: '24px',
          textAlign: 'center',
          backgroundColor: '#F9FAFB',
          borderRadius: '8px',
          border: '1px solid #E5E7EB',
        }}>
          <ImageIcon size={32} style={{ color: '#D1D5DB', margin: '0 auto 12px' }} />
          <p style={{
            margin: '0',
            color: '#9CA3AF',
            fontSize: '14px',
          }}>
            Sin fotos aún
          </p>
        </div>
      )}

      {/* Indicador de carga */}
      {isLoading && (
        <div style={{
          marginTop: '12px',
          padding: '12px',
          backgroundColor: '#EFF6FF',
          borderRadius: '6px',
          fontSize: '12px',
          color: '#005A9E',
          textAlign: 'center',
        }}>
          Subiendo foto... ⏳
        </div>
      )}
    </div>
  );
};

export default PhotoUpload;
