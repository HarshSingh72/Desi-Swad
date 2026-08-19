import { products } from '../data/products'
import { reviews as initialReviews } from '../data/siteContent'

const REVIEWS_STORAGE_KEY = 'desi_swad_reviews_v1'

export const getProducts = async () => {
  return Promise.resolve(products)
}

export const getProductById = async (id) => {
  return Promise.resolve(products.find((product) => product.id === id) || null)
}

export const createOrder = async (orderPayload) => {
  const orderId = `DS-${Math.floor(100000 + Math.random() * 900000)}`
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: orderId,
        status: 'confirmed',
        estimatedDelivery: '3-4 Business Days',
        createdAt: new Date().toISOString(),
        ...orderPayload,
      })
    }, 400)
  })
}

export const checkPincodeServiceability = async (pincode) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const cleanPin = (pincode || '').trim()
      if (!/^\d{6}$/.test(cleanPin)) {
        resolve({ serviceable: false, message: 'Please enter a valid 6-digit PIN code.' })
      } else {
        const isExpress = ['221', '110', '400', '560', '500', '700', '380'].some((prefix) => cleanPin.startsWith(prefix))
        resolve({
          serviceable: true,
          pincode: cleanPin,
          estimatedDays: isExpress ? '2-3 Business Days (Express Village Dispatch)' : '3-5 Business Days',
          codAvailable: true,
          message: `Delivery available for ${cleanPin}! Free delivery on orders above ₹999.`,
        })
      }
    }, 300)
  })
}

export const getReviews = async () => {
  try {
    const saved = localStorage.getItem(REVIEWS_STORAGE_KEY)
    if (saved) {
      return Promise.resolve(JSON.parse(saved))
    }
  } catch {
    // fallback
  }
  return Promise.resolve(initialReviews)
}

export const submitReview = async (reviewPayload) => {
  const currentReviews = await getReviews()
  const newReview = {
    id: Date.now(),
    date: 'Just now',
    verified: true,
    avatar: `https://images.unsplash.com/photo-${1534528741775 + (currentReviews.length % 5)}?auto=format&fit=crop&w=200&q=80`,
    ...reviewPayload,
  }
  const updated = [newReview, ...currentReviews]
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // ignore
  }
  return Promise.resolve(newReview)
}
