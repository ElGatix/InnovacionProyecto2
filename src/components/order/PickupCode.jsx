// src/components/order/PickupCode.jsx
import { Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

const PickupCode = ({ code, orderNumber }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    toast.success('Código copiado')
    
    setTimeout(() => {
      setCopied(false)
    }, 2000)
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-700 mb-2">
          Código de Retiro
        </h3>
        <p className="text-sm text-gray-500 mb-6">
          Muestra este código al recoger tu orden
        </p>

        {/* Order Number */}
        <div className="mb-6">
          <p className="text-sm text-gray-500 mb-1">Número de Orden</p>
          <p className="text-2xl font-bold text-gray-700">
            {orderNumber}
          </p>
        </div>

        {/* Pickup Code */}
        <div className="bg-gray-700 text-white rounded-lg p-8 mb-4">
          <p className="text-sm mb-2">Código</p>
          <p className="text-5xl font-bold tracking-wider font-mono">
            {code}
          </p>
        </div>

        {/* Copy Button */}
        <button
          onClick={handleCopy}
          className="w-full flex items-center justify-center space-x-2 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-5 h-5 text-green-600" />
              <span className="text-green-600 font-medium">Copiado</span>
            </>
          ) : (
            <>
              <Copy className="w-5 h-5 text-gray-600" />
              <span className="text-gray-700 font-medium">Copiar Código</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}

export default PickupCode