// src/components/order/OrderItems.jsx
import { formatPrice } from '../../lib/utils'

const OrderItems = ({ items, subtotal, tax, total }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-bold text-gray-700 mb-4">
        Detalles del Pedido
      </h3>

      {/* Items List */}
      <div className="space-y-4 mb-6">
        {items.map((item, index) => (
          <div
            key={index}
            className="flex justify-between items-start pb-4 border-b last:border-b-0"
          >
            <div className="flex-1">
              <p className="font-semibold text-gray-700">
                {item.quantity}x {item.menu_item_name}
              </p>
              {item.special_instructions && (
                <p className="text-sm text-gray-500 mt-1">
                  Nota: {item.special_instructions}
                </p>
              )}
              <p className="text-sm text-gray-600 mt-1">
                {formatPrice(item.unit_price)} c/u
              </p>
            </div>
            <p className="font-bold text-gray-700">
              {formatPrice(item.subtotal)}
            </p>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="space-y-2 pt-4 border-t">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>IVA (12%)</span>
          <span>{formatPrice(tax)}</span>
        </div>
        <div className="flex justify-between text-xl font-bold text-gray-700 pt-2 border-t">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>
    </div>
  )
}

export default OrderItems