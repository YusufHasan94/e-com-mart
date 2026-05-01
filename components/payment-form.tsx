"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useStripe, useElements, CardElement, Elements } from "@stripe/react-stripe-js"
import { getStripe } from "@/lib/stripe"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Card, CardContent } from "@/components/ui/card"
import { CreditCard, Smartphone, Wallet, ArrowRight, Loader2, ArrowLeft, ShieldCheck, Banknote } from "lucide-react"
import { apiService, ApiPaymentMethod } from "@/lib/api-service"
import { useAuth } from "@/contexts/auth-context"
import { CryptomusPaymentForm } from "@/components/cryptomus-payment-form"
import { PayPalPaymentForm } from "@/components/paypal-payment-form"

interface PaymentFormProps {
  onSubmit: (data: any) => void
  onMethodChange?: (method: string) => void
  selectedCountry?: string
  onBack?: () => void
  clientSecret?: string
  amount: number
  currency?: string
  sessionUuid?: string
  token?: string
}

// ─── Inner Stripe card form ─────────────────────────────────────────────────
// CardElement does NOT need a clientSecret upfront unlike PaymentElement.
// On submit: fetch client_secret from backend, then confirmCardPayment.
function StripeCardForm({
  onSubmit,
  onBack,
  paymentMethod,
  sessionUuid,
  token,
}: {
  onSubmit: (data: any) => void
  onBack?: () => void
  paymentMethod: string
  sessionUuid?: string
  token?: string
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements) return

    setIsProcessing(true)
    setErrorMessage("")

    const cardElement = elements.getElement(CardElement)
    if (!cardElement) {
      setErrorMessage("Card form not ready. Please refresh and try again.")
      setIsProcessing(false)
      return
    }

    try {
      // Step 1: fetch client_secret from backend
      let clientSecret = ""
      if (sessionUuid && token) {
        const res = await apiService.payCheckoutSession(token, sessionUuid, {
          payment_method: paymentMethod,
        })
        console.log("[Stripe] payCheckoutSession response:", res)
        clientSecret =
          res.data?.payment?.client_secret ||
          res.data?.client_secret ||
          ""
        if (!clientSecret) {
          setErrorMessage(res.error || "Could not initialise payment. Please try again.")
          setIsProcessing(false)
          return
        }
      }

      // Step 2: confirm the card payment
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: cardElement },
      })

      if (error) {
        console.error("[Stripe] confirmCardPayment error:", error)
        setErrorMessage(error.message || "Payment failed. Please try again.")
        setIsProcessing(false)
      } else if (paymentIntent) {
        onSubmit({
          paymentMethod,
          stripePaymentIntentId: paymentIntent.id,
          stripeStatus: paymentIntent.status,
        })
      }
    } catch (err: any) {
      console.error("[Stripe] Unexpected error:", err)
      setErrorMessage("An unexpected error occurred. Please try again.")
      setIsProcessing(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-3">
        <Label className="text-sm font-medium">Card Details</Label>
        <div className="rounded-lg border bg-card p-4 shadow-sm">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: "16px",
                  color: "#1a1a1a",
                  fontFamily: "Inter, system-ui, sans-serif",
                  "::placeholder": { color: "#aab7c4" },
                },
                invalid: { color: "#fa755a" },
              },
              hidePostalCode: false,
            }}
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
          <span>Your payment is secured and encrypted by Stripe</span>
        </div>
        {errorMessage && (
          <p className="text-sm text-red-500 font-medium">{errorMessage}</p>
        )}
      </div>

      <div className="flex gap-4">
        {onBack && (
          <Button type="button" variant="outline" onClick={onBack} className="flex-1 bg-transparent" disabled={isProcessing}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        )}
        <Button type="submit" className="flex-1" disabled={!stripe || !elements || isProcessing}>
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              Continue to Review
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </form>
  )
}

// ─── Non-Stripe fallback form (PayPal, wallets, etc.) ───────────────────────
function FallbackPaymentForm({
  paymentMethod,
  methodName,
  onSubmit,
  onBack,
}: {
  paymentMethod: string
  methodName: string
  onSubmit: (data: any) => void
  onBack?: () => void
}) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ paymentMethod })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
        You selected <span className="font-semibold text-foreground">{methodName}</span>.
        {paymentMethod === "cod" ? " You will pay with cash upon delivery of your order." : " You will be redirected to complete your payment after placing the order."}
      </div>
      <div className="flex gap-4">
        {onBack && (
          <Button type="button" variant="outline" onClick={onBack} className="flex-1 bg-transparent">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        )}
        <Button type="submit" className="flex-1">
          Continue to Review
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </form>
  )
}

// ─── Main PaymentForm component ───────────────────────────────────────────────
export function PaymentForm({
  onSubmit,
  onMethodChange,
  selectedCountry,
  onBack,
  clientSecret,
  amount,
  currency = "USD",
  sessionUuid,
  token: tokenProp,
}: PaymentFormProps) {
  const { token: authToken } = useAuth()
  const token = tokenProp || authToken
  const [paymentMethod, setPaymentMethod] = useState("")
  const [paymentMethods, setPaymentMethods] = useState<ApiPaymentMethod[]>([])
  const [methodDetails, setMethodDetails] = useState<any>(null)
  const [isFetchingDetails, setIsFetchingDetails] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchPaymentMethods = async () => {
      if (token) {
        setIsLoading(true)
        const response = await apiService.getPaymentMethods(token)
        if (response.success && response.data) {
          const filtered = response.data.filter((m: any) => {
            const isActive = m.is_active !== false
            const countryMatch = !m.country || m.country === selectedCountry
            return isActive && countryMatch
          })
          const hasCod = filtered.some((m: any) => m.code === "cod" || m.code.toLowerCase().includes("cash"))
          if (!hasCod) {
            filtered.push({
              code: "cod",
              name: "Cash on Delivery",
              description: "Pay with cash upon delivery.",
              is_active: true
            })
          }

          setPaymentMethods(filtered)
          if (filtered.length > 0) {
            setPaymentMethod(filtered[0].code)
            onMethodChange?.(filtered[0].code)
          }
        }
        setIsLoading(false)
      }
    }
    fetchPaymentMethods()
  }, [token, selectedCountry])

  const isStripeMethod =
    paymentMethod.toLowerCase() === "card" ||
    paymentMethod.toLowerCase() === "stripe" ||
    paymentMethod.toLowerCase() === "credit_card"

  const isCryptomusMethod =
    paymentMethod.toLowerCase().includes("cryptomus") ||
    paymentMethod.toLowerCase().includes("crypto")

  const isPayPalMethod = paymentMethod.toLowerCase().includes("paypal")

  const selectedMethodObj = paymentMethods.find((m) => m.code === paymentMethod)

  // Fetch specialized details when standard method changes
  useEffect(() => {
    const fetchDetails = async () => {
      if (token && paymentMethod) {
        setIsFetchingDetails(true)
        setMethodDetails(null)
        const res = await apiService.getPaymentMethodDetails(token, paymentMethod)
        if (res.success && res.data) {
          setMethodDetails(res.data)
        }
        setIsFetchingDetails(false)
      }
    }
    fetchDetails()
  }, [token, paymentMethod])

  if (isLoading) {
    return <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
  }

  return (
    <div className="space-y-6">
      {/* Payment method selector */}
      <div className="space-y-4">
        <Label>Payment Method</Label>
        {paymentMethods.length === 0 ? (
          // If no API methods available, show Stripe card as the default option
          <div>
            <Card className="ring-2 ring-primary">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <CreditCard className="h-5 w-5 text-primary" />
                  <span className="font-medium">Credit / Debit Card</span>
                  <span className="ml-auto text-xs text-muted-foreground">Secured by Stripe</span>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <RadioGroup value={paymentMethod} onValueChange={(v) => { setPaymentMethod(v); onMethodChange?.(v) }}>
            <div className="space-y-3">
              {paymentMethods.map((method) => (
                <Card key={method.code} className={paymentMethod === method.code ? "ring-2 ring-primary" : ""}>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value={method.code} id={method.code} />
                      {method.code.toLowerCase().includes("card") || method.code.toLowerCase().includes("stripe")
                        ? <CreditCard className="h-5 w-5" />
                        : method.code.toLowerCase().includes("paypal")
                          ? <Wallet className="h-5 w-5" />
                          : method.code.toLowerCase().includes("apple")
                            ? <Smartphone className="h-5 w-5" />
                            : method.code.toLowerCase() === "cod" || method.code.toLowerCase().includes("cash")
                              ? <Banknote className="h-5 w-5 text-green-600" />
                              : <Wallet className="h-5 w-5" />}
                      <Label htmlFor={method.code} className="flex-1 cursor-pointer font-medium">
                        {method.name}
                      </Label>
                      {method.logo && <img src={method.logo} alt={method.name} className="h-6 object-contain" />}
                    </div>
                    {paymentMethod === method.code && method.description && (
                      <div className="mt-2 ml-8 text-sm text-muted-foreground">{method.description}</div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </RadioGroup>
        )}
      </div>

      {isFetchingDetails ? (
        <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading payment method details…
        </div>
      ) : methodDetails && methodDetails.instructions && (
        <div className="rounded-lg border bg-blue-50/50 p-4 text-sm text-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
          <div className="font-semibold mb-1">Payment Instructions</div>
          <p className="whitespace-pre-line">{methodDetails.instructions}</p>
        </div>
      )}

      {/* Stripe card form or fallback */}
      {isStripeMethod ? (
        // CardElement works without a clientSecret upfront — secret is fetched on submit
        <Elements stripe={getStripe()}>
          <StripeCardForm
            onSubmit={onSubmit}
            onBack={onBack}
            paymentMethod={paymentMethod}
            sessionUuid={sessionUuid}
            token={token || undefined}
          />
        </Elements>
      ) : isCryptomusMethod ? (
        <CryptomusPaymentForm
          amount={amount}
          currency={currency}
          paymentMethod={paymentMethod}
          onSubmit={onSubmit}
          onBack={onBack}
        />
      ) : isPayPalMethod ? (
        <PayPalPaymentForm
          amount={amount}
          currency={currency}
          paymentMethod={paymentMethod}
          onSubmit={onSubmit}
          onBack={onBack}
        />
      ) : (
        <FallbackPaymentForm
          paymentMethod={paymentMethod}
          methodName={selectedMethodObj?.name || paymentMethod}
          onSubmit={onSubmit}
          onBack={onBack}
        />
      )}
    </div>
  )
}
