// Export all middleware for easy importing
export * from './auth'
export * from './role'
export * from './guest'

/**
 * Apply multiple middleware functions
 */
export const applyMiddleware = (middlewares) => {
  return (to, from, next) => {
    const applyNext = (index) => {
      if (index >= middlewares.length) {
        return next()
      }
      
      const middleware = middlewares[index]
      middleware(to, from, (result) => {
        if (result === false) {
          next(false)
        } else if (typeof result === 'string' || typeof result === 'object') {
          next(result)
        } else {
          applyNext(index + 1)
        }
      })
    }
    
    applyNext(0)
  }
}

/**
 * Create route meta with middleware requirements
 */
export const createRouteMeta = (options = {}) => {
  const {
    requiresAuth = false,
    guestOnly = false,
    role = null,
    title = null,
    breadcrumb = null
  } = options

  const meta = {}

  if (requiresAuth) meta.requiresAuth = true
  if (guestOnly) meta.guestOnly = true
  if (role) meta.role = role
  if (title) meta.title = title
  if (breadcrumb) meta.breadcrumb = breadcrumb

  return meta
}