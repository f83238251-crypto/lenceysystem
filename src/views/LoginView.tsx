import React, { useState } from 'react';
import { Button, Card, InputField } from '@/components';
import { AlertCircle } from 'lucide-react';

export const LoginView: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      console.log('Login attempt:', { email });
      setError(null);
    } catch (err) {
      setError('Error al iniciar sesión. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <Card title="Iniciar Sesión" className="w-full max-w-md">
        {error && (
          <div className="flex items-center gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <p className="text-xs text-red-700">{error}</p>
          </div>
        )}

        <InputField
          label="Correo Electrónico"
          type="email"
          placeholder="tu@correo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mb-4"
        />

        <InputField
          label="Contraseña"
          type="password"
          placeholder="Tu contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mb-6"
        />

        <div className="flex gap-3">
          <Button
            variant="primary"
            onClick={handleLogin}
            disabled={loading}
            className="flex-1"
          >
            {loading ? 'Cargando...' : 'Iniciar Sesión'}
          </Button>
          <Button variant="secondary" className="flex-1">
            Registrarse
          </Button>
        </div>

        <p className="text-xs text-text-secondary text-center mt-4">
          Por tu seguridad, usa una contraseña fuerte
        </p>
      </Card>
    </div>
  );
};

export default LoginView;
