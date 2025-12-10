// src/pages/auth/ForgotPasswordPage.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Loader2, ArrowLeft, CheckCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { toast } from 'sonner'

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const [error, setError] = useState('')

  const validateEmail = (email) => {
    return /\S+@\S+\.\S+/.test(email)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email) {
      setError('El correo es requerido')
      return
    }

    if (!validateEmail(email)) {
      setError('El correo no es válido')
      return
    }

    setLoading(true)

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      })

      if (resetError) {
        toast.error('Error al enviar el correo')
        console.error('Reset password error:', resetError)
        return
      }

      setEmailSent(true)
      toast.success('Correo enviado exitosamente')
    } catch (error) {
      console.error('Unexpected error:', error)
      toast.error('Error inesperado')
    } finally {
      setLoading(false)
    }
  }

  if (emailSent) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-700 mb-4">
            Correo Enviado
          </h2>
          
          <p className="text-gray-600 mb-6">
            Hemos enviado un enlace para restablecer tu contraseña a:
          </p>
          
          <p className="text-gray-700 font-medium mb-8">
            {email}
          </p>
          
          <p className="text-sm text-gray-500 mb-8">
            Revisa tu bandeja de entrada y sigue las instrucciones para crear una nueva contraseña.
            Si no ves el correo, revisa tu carpeta de spam.
          </p>

          <div className="space-y-3">
            <Link
              to="/auth/login"
              className="block w-full bg-gray-700 text-white py-3 px-4 rounded-lg font-medium hover:bg-gray-600 transition-colors text-center"
            >
              Volver al inicio de sesión
            </Link>
            
            <button
              onClick={() => setEmailSent(false)}
              className="block w-full text-gray-600 hover:text-gray-800 py-2"
            >
              Enviar correo nuevamente
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="mb-8">
        <Link
          to="/auth/login"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-800 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Volver al inicio de sesión
        </Link>
        
        <h2 className="text-3xl font-bold text-gray-700 mb-2">
          ¿Olvidaste tu contraseña?
        </h2>
        <p className="text-gray-500">
          No te preocupes, te enviaremos instrucciones para restablecerla.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Correo Electrónico
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError('')
              }}
              className={`block w-full pl-10 pr-3 py-2 border ${
                error ? 'border-red-500' : 'border-gray-300'
              } rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent`}
              placeholder="tu@email.com"
              disabled={loading}
            />
          </div>
          {error && (
            <p className="mt-1 text-sm text-red-500">{error}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gray-700 text-white py-3 px-4 rounded-lg font-medium hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin h-5 w-5 mr-2" />
              Enviando correo...
            </>
          ) : (
            'Enviar enlace de recuperación'
          )}
        </button>
      </form>

      {/* Additional Info */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-600">
          <strong>Nota:</strong> El enlace de recuperación expirará en 1 hora por razones de seguridad.
        </p>
      </div>
    </div>
  )
}

export default ForgotPasswordPage