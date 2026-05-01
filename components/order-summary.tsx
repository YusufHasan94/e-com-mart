"use client"

import { useCart } from "@/contexts/cart-context"
import { useCurrency } from "@/contexts/currency-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CouponInput } from "@/components/coupon-input"

interface OrderSummaryProps {
  taxAmount?: number
}

export function OrderSummary({ taxAmount = 0 }: OrderSummaryProps) {
  const { state } = useCart()
  const { convertAndFormatPriceSync } = useCurrency()

  const subtotal = state.total
  const shipping = subtotal > 50 ? 0 : 9.99
  const discount = state.discount || 0
  const total = subtotal + shipping + taxAmount - discount

  return (
    <Card className="sticky top-4">
      <CardHeader className="p-3">
        <CardTitle>Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 p-3 pt-0">
        <div className="space-y-3">
          {state.items.map((item) => (
            <div key={`${item.id}-${Math.random()}`} className="flex items-center gap-3">
              <img src={item.image || "/placeholder.svg"} alt={item.title} className="w-12 h-12 object-cover rounded" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{item.title}</p>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {item.platform}
                  </Badge>
                </div>
              </div>
              <p className="font-medium text-sm">{convertAndFormatPriceSync(item.price)}</p>
            </div>
          ))}
        </div>

        <Separator />

        {/* Coupon Input */}
        <div>
          <CouponInput />
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span>Subtotal ({state.itemCount} items)</span>
            <span>{convertAndFormatPriceSync(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Shipping</span>
            <span>{shipping === 0 ? "Free" : convertAndFormatPriceSync(shipping)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Tax</span>
            <span>{convertAndFormatPriceSync(taxAmount)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-sm text-green-600 dark:text-green-400">
              <span>Discount</span>
              <span>-{convertAndFormatPriceSync(discount)}</span>
            </div>
          )}
          <Separator />
          <div className="flex justify-between font-medium">
            <span>Total</span>
            <span>{convertAndFormatPriceSync(total)}</span>
          </div>
        </div>

        {shipping === 0 && (
          <div className="text-xs text-green-600 text-center">🎉 Free shipping on orders over $50!</div>
        )}
      </CardContent>
    </Card>
  )
}
