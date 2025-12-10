// src/components/order/OrderStatus.jsx
import { Package, Clock, CheckCircle, XCircle } from 'lucide-react'

const OrderStatus = ({ order }) => {
  const { status } = order

  const steps = [
    {
      id: 'received',
      label: 'Recibida',
      icon: Package,
      description: 'Tu orden ha sido recibida'
    },
    {
      id: 'preparing',
      label: 'Preparando',
      icon: Clock,
      description: 'Estamos preparando tu orden'
    },
    {
      id: 'ready',
      label: 'Lista',
      icon: CheckCircle,
      description: 'Tu orden está lista'
    },
    {
      id: 'completed',
      label: 'Completada',
      icon: CheckCircle,
      description: 'Orden entregada'
    }
  ]

  const getStepStatus = (stepId) => {
    const statusOrder = ['received', 'preparing', 'ready', 'completed']
    const currentIndex = statusOrder.indexOf(status)
    const stepIndex = statusOrder.indexOf(stepId)

    if (status === 'cancelled') {
      return 'cancelled'
    }

    if (stepIndex < currentIndex) {
      return 'completed'
    } else if (stepIndex === currentIndex) {
      return 'current'
    } else {
      return 'pending'
    }
  }

  const getStepColor = (stepStatus) => {
    switch (stepStatus) {
      case 'completed':
        return 'bg-green-500 text-white'
      case 'current':
        return 'bg-blue-500 text-white animate-pulse'
      case 'cancelled':
        return 'bg-red-500 text-white'
      default:
        return 'bg-gray-200 text-gray-400'
    }
  }

  if (status === 'cancelled') {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center space-x-4">
          <div className="bg-red-100 p-4 rounded-full">
            <XCircle className="w-8 h-8 text-red-700" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-700">Orden Cancelada</h3>
            <p className="text-gray-500">Esta orden ha sido cancelada</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-bold text-gray-700 mb-6">
        Estado de la Orden
      </h3>

      {/* Desktop - Horizontal Steps */}
      <div className="hidden md:block">
        <div className="flex items-center justify-between relative">
          {/* Progress Line */}
          <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 -z-10">
            <div
              className="h-full bg-green-500 transition-all duration-500"
              style={{
                width: `${(steps.findIndex(s => s.id === status) / (steps.length - 1)) * 100}%`
              }}
            />
          </div>

          {steps.map((step, index) => {
            const StepIcon = step.icon
            const stepStatus = getStepStatus(step.id)

            return (
              <div key={step.id} className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${getStepColor(
                    stepStatus
                  )} mb-2 transition-all duration-300`}
                >
                  <StepIcon className="w-6 h-6" />
                </div>
                <p
                  className={`text-sm font-medium ${
                    stepStatus === 'pending' ? 'text-gray-400' : 'text-gray-700'
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-xs text-gray-500 text-center max-w-[120px]">
                  {step.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Mobile - Vertical Steps */}
      <div className="md:hidden space-y-4">
        {steps.map((step, index) => {
          const StepIcon = step.icon
          const stepStatus = getStepStatus(step.id)

          return (
            <div key={step.id} className="flex items-start space-x-4">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${getStepColor(
                  stepStatus
                )}`}
              >
                <StepIcon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p
                  className={`font-medium ${
                    stepStatus === 'pending' ? 'text-gray-400' : 'text-gray-700'
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-sm text-gray-500">{step.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default OrderStatus