import { useEffect, useMemo, useState } from 'react'

const CART_STORAGE_KEY = 'desi_swad_cart_v1'

export function useCart() {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [promoCode, setPromoCode] = useState('')
  const [discountAmount, setDiscountAmount] = useState(0)
  const [promoError, setPromoError] = useState('')
  const [promoSuccess, setPromoSuccess] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // ignore
    }
  }, [items])

  const addItem = (product, quantity = 1) => {
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === product.id)

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        )
      }

      return [...currentItems, { ...product, quantity }]
    })
  }

  const updateQuantity = (productId, change) => {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + change) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  const removeItem = (productId) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId),
    )
  }

  const clearCart = () => {
    setItems([])
    setPromoCode('')
    setDiscountAmount(0)
    setPromoError('')
    setPromoSuccess('')
  }

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  )

  const originalTotal = useMemo(
    () => items.reduce((sum, item) => sum + (item.originalPrice || item.price) * item.quantity, 0),
    [items],
  )

  // Free delivery threshold is ₹999
  const FREE_SHIPPING_THRESHOLD = 999
  const isFreeDelivery = subtotal >= FREE_SHIPPING_THRESHOLD
  const delivery = subtotal > 0 ? (isFreeDelivery ? 0 : 70) : 0
  const amountNeededForFreeDelivery = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)

  const applyPromo = (code) => {
    const cleanCode = (code || '').trim().toUpperCase()
    setPromoError('')
    setPromoSuccess('')

    if (!cleanCode) {
      setPromoError('Please enter a valid coupon code.')
      return false
    }

    if (cleanCode === 'DESI10') {
      const discount = Math.round(subtotal * 0.10)
      setDiscountAmount(discount)
      setPromoCode(cleanCode)
      setPromoSuccess('10% DESI10 Discount Applied!')
      return true
    } else if (cleanCode === 'SHUDDH100') {
      if (subtotal < 1000) {
        setPromoError('SHUDDH100 requires a minimum cart value of ₹1,000.')
        return false
      }
      setDiscountAmount(100)
      setPromoCode(cleanCode)
      setPromoSuccess('₹100 SHUDDH100 Discount Applied!')
      return true
    } else {
      setPromoError('Invalid coupon code. Try DESI10 for 10% off.')
      return false
    }
  }

  const removePromo = () => {
    setPromoCode('')
    setDiscountAmount(0)
    setPromoError('')
    setPromoSuccess('')
  }

  const total = Math.max(0, subtotal - discountAmount + delivery)
  const totalSavings = (originalTotal - subtotal) + discountAmount + (isFreeDelivery && subtotal > 0 ? 70 : 0)

  return {
    items,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    originalTotal,
    delivery,
    isFreeDelivery,
    amountNeededForFreeDelivery,
    freeDeliveryThreshold: FREE_SHIPPING_THRESHOLD,
    discountAmount,
    promoCode,
    promoError,
    promoSuccess,
    applyPromo,
    removePromo,
    total,
    totalSavings,
    itemCount: items.reduce((count, item) => count + item.quantity, 0),
  }
}
