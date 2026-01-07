import React from 'react';

interface ResponsiveTableProps {
  columns: Array<{
    key: string;
    label: string;
    width?: string;
    align?: 'left' | 'center' | 'right';
  }>;
  data: Array<Record<string, React.ReactNode>>;
  onRowClick?: (row: Record<string, React.ReactNode>) => void;
  isLoading?: boolean;
  emptyMessage?: string;
}

export const ResponsiveTable: React.FC<ResponsiveTableProps> = ({
  columns,
  data,
  onRowClick,
  isLoading,
  emptyMessage = 'No hay datos disponibles',
}) => {
  if (isLoading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: '#9CA3AF' }}>
        Cargando...
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: '#9CA3AF' }}>
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      style={{
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch',
        borderRadius: '8px',
        border: '1px solid #E5E7EB',
      }}
    >
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          minWidth: '600px',
        }}
      >
        <thead>
          <tr style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
            {columns.map((col) => (
              <th
                key={col.key}
                style={{
                  padding: '12px 16px',
                  textAlign: col.align || 'left',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#6B7280',
                  width: col.width,
                  minWidth: '100px',
                }}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              onClick={() => onRowClick?.(row)}
              style={{
                borderBottom: '1px solid #F3F4F6',
                backgroundColor: '#FFFFFF',
                cursor: onRowClick ? 'pointer' : 'default',
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => {
                if (onRowClick) {
                  (e.currentTarget as HTMLElement).style.backgroundColor = '#F9FAFB';
                }
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = '#FFFFFF';
              }}
            >
              {columns.map((col) => (
                <td
                  key={`${rowIndex}-${col.key}`}
                  style={{
                    padding: '12px 16px',
                    fontSize: '14px',
                    color: '#1F2937',
                    textAlign: col.align || 'left',
                    width: col.width,
                  }}
                >
                  {row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ResponsiveTable;
