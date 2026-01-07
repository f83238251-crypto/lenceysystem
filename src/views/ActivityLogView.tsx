import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db, AUDIT_LOGS_COLLECTION } from '../firebase/config';
import { DefaultButton } from '@fluentui/react';

interface AuditLog {
  userId: string;
  action: string;
  description: string;
  date: string;
}

const ActivityLogView: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      const querySnapshot = await getDocs(collection(db, AUDIT_LOGS_COLLECTION));
      const logsData = querySnapshot.docs.map((doc) => doc.data() as AuditLog);
      setLogs(logsData);
    };

    fetchLogs();
  }, []);

  return (
    <div>
      <h1>Historial de Actividad</h1>
      <table>
        <thead>
          <tr>
            <th>Usuario</th>
            <th>Acción</th>
            <th>Descripción</th>
            <th>Fecha</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log, index) => (
            <tr key={index}>
              <td>{log.userId}</td>
              <td>{log.action}</td>
              <td>{log.description}</td>
              <td>{new Date(log.date).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <DefaultButton text="Volver" onClick={() => window.history.back()} />
    </div>
  );
};

export default ActivityLogView;