import { useCallback, useState } from 'react'

import { version } from '../../../../package.json'

import createStorage from '../utils/create-storage.js'

const {
  get: getSessionSecret,
  set: storeSessionSecret,
  reset: clearSessionSecret,
} = createStorage(`ackee_session_${version}`)

export { getSessionSecret }

export default () => {
  const [sessionSecret, setSecret] = useState(getSessionSecret)

  const setSessionSecret = useCallback((secret) => {
    setSecret(storeSessionSecret(secret))
  }, [])

  const resetSession = useCallback(() => {
    setSecret(clearSessionSecret())
  }, [])

  return {
    sessionSecret,
    setSessionSecret,
    resetSession,
  }
}
