import React from 'react';

interface TableCardProps {
  title?: string;
  subtitle?: string;
  fields: Array<{
    label: string;
    value: React.ReactNode;
  }>;
  actions?: React.ReactNode;
  isOverdue?: boolean;
}

export const TableCard: React.FC<TableCardProps> = ({ title, subtitle, fields, actions, isOverdue }) => {
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E5E7EB',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '12px',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
        borderLeft: isOverdue ? '4px solid #991B1B' : '4px solid #E5E7EB',
        transition: 'all 0.2s',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
      }}
    >
      {/* Header */}
      {title && (
        <div style={{ marginBottom: '12px' }}>
          <h3
            style={{
              margin: '0 0 4px 0',
              fontSize: '16px',
              fontWeight: '600',
              color: isOverdue ? '#991B1B' : '#1F2937',
            }}
          >
            {title}
          </h3>
          {subtitle && (
            <p
              style={{
                margin: 0,
                fontSize: '13px',
                color: '#9CA3AF',
              }}
            >
              {subtitle}
            </p>
          )}
        </div>
      )}

      {/* Fields */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', marginBottom: actions ? '16px' : 0 }}>
        {fields.map((field, index) => (
          <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span
              style={{
                fontSize: '13px',
                color: '#6B7280',
                fontWeight: '500',
                marginRight: '8px',
              }}
            >
              {field.label}
            </span>
            <span
              style={{
                fontSize: '14px',
                color: '#1F2937',
                fontWeight: '500',
                textAlign: 'right',
                flex: 1,
              }}
            >
              {field.value}
            </span>
          </div>
        ))}
      </div>

      {/* Actions */}
      {actions && (
        <div
          style={{
            borderTop: '1px solid #E5E7EB',
            paddingTop: '12px',
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          {actions}
        </div>
      )}
    </div>
  );
};

export default TableCard;
