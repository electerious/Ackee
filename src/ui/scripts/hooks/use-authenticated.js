import isAuthenticationError from '../utils/is-authentication-error.js'

export default (sessionSecret, errors, reset) => {
  const hasSession = sessionSecret != null
  if (!hasSession) return false

  const hasAuthenticationError = errors.some(isAuthenticationError)
  if (hasAuthenticationError === true) {
    reset()
    return false
  }

  return true
}
