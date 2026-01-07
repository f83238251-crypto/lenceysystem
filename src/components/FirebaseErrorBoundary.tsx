import React from 'react';
import { AlertCircle } from 'lucide-react';

interface FirebaseErrorBoundaryProps {
  children: React.ReactNode;
}

interface FirebaseErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class FirebaseErrorBoundary extends React.Component<
  FirebaseErrorBoundaryProps,
  FirebaseErrorBoundaryState
> {
  constructor(props: FirebaseErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    if (error.message.includes('invalid-api-key') || 
        error.message.includes('Firebase')) {
      return { hasError: true, error };
    }
    throw error;
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <AlertCircle
                  size={24}
                  className="text-red-600 flex-shrink-0 mt-0.5"
                />
                <div>
                  <h2 className="text-lg font-semibold text-red-900 mb-2">
                    Configuración de Firebase Requerida
                  </h2>
                  <p className="text-sm text-red-800 mb-4">
                    Las credenciales de Firebase no están configuradas. Por favor, sigue estos pasos:
                  </p>
                  <ol className="text-sm text-red-800 space-y-2 mb-4">
                    <li className="flex gap-2">
                      <span className="font-semibold flex-shrink-0">1.</span>
                      <span>
                        Copia el archivo <code className="bg-red-100 px-2 py-1 rounded">.env.example</code> a <code className="bg-red-100 px-2 py-1 rounded">.env</code>
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold flex-shrink-0">2.</span>
                      <span>
                        Obtén tus credenciales de{' '}
                        <a
                          href="https://console.firebase.google.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline font-semibold hover:no-underline"
                        >
                          Firebase Console
                        </a>
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold flex-shrink-0">3.</span>
                      <span>Completa los valores en tu archivo <code className="bg-red-100 px-2 py-1 rounded">.env</code></span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold flex-shrink-0">4.</span>
                      <span>Reinicia el servidor de desarrollo</span>
                    </li>
                  </ol>
                  <p className="text-xs text-red-700 bg-red-100 p-3 rounded">
                    <strong>Error:</strong> {this.state.error?.message}
                  </p>
                  <div className="mt-4 pt-4 border-t border-red-200">
                    <a
                      href="file:///FIREBASE_SETUP.md"
                      className="text-sm font-semibold text-red-600 hover:text-red-700"
                    >
                      Ver guía de configuración →
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default FirebaseErrorBoundary;
