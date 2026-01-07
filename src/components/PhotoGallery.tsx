import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { ServicePhotoEvidence } from '@/firebase';

interface PhotoGalleryProps {
  photos?: ServicePhotoEvidence[];
  maxDisplay?: number;
  compact?: boolean;
}

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({
  photos = [],
  maxDisplay = 3,
  compact = false,
}) => {
  if (!photos || photos.length === 0) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '12px',
        color: '#9CA3AF',
      }}>
        <ImageIcon size={14} />
        <span>Sin fotos</span>
      </div>
    );
  }

  const displayPhotos = photos.slice(0, maxDisplay);
  const remainingCount = photos.length - displayPhotos.length;

  if (compact) {
    // Vista compacta: miniaturas pequeñas en una fila
    return (
      <div style={{
        display: 'flex',
        gap: '6px',
        alignItems: 'center',
      }}>
        {displayPhotos.map((photo, index) => (
          <a
            key={index}
            href={photo.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-block',
              width: '40px',
              height: '40px',
              borderRadius: '4px',
              overflow: 'hidden',
              border: '1px solid #E5E7EB',
              cursor: 'pointer',
              transition: 'box-shadow 0.2s',
              textDecoration: 'none',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 0 0 2px #005A9E';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
            }}
            title={`Foto - ${photo.fileName}`}
          >
            <img
              src={photo.url}
              alt={`Foto ${index + 1}`}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </a>
        ))}
        {remainingCount > 0 && (
          <span style={{
            fontSize: '11px',
            color: '#6B7280',
            padding: '2px 6px',
            backgroundColor: '#F3F4F6',
            borderRadius: '4px',
            fontWeight: '500',
          }}>
            +{remainingCount}
          </span>
        )}
      </div>
    );
  }

  // Vista normal: grid de fotos
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
      gap: '8px',
      padding: '8px',
      backgroundColor: '#F9FAFB',
      borderRadius: '6px',
      border: '1px solid #E5E7EB',
    }}>
      {displayPhotos.map((photo, index) => (
        <a
          key={index}
          href={photo.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'block',
            borderRadius: '4px',
            overflow: 'hidden',
            border: '1px solid #E5E7EB',
            aspectRatio: '1',
            cursor: 'pointer',
            transition: 'transform 0.2s, box-shadow 0.2s',
            textDecoration: 'none',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = 'none';
          }}
          title={`Foto ${index + 1} - ${photo.fileName}`}
        >
          <img
            src={photo.url}
            alt={`Foto ${index + 1}`}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        </a>
      ))}
      {remainingCount > 0 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#F3F4F6',
          borderRadius: '4px',
          border: '1px solid #E5E7EB',
          fontSize: '12px',
          fontWeight: '600',
          color: '#6B7280',
          padding: '8px',
        }}>
          +{remainingCount}
        </div>
      )}
    </div>
  );
};

export default PhotoGallery;
