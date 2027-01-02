import { SetContextLink } from '@apollo/client/link/context'

import { getSessionSecret } from '../../hooks/use-session.js'

export default () => {
  return new SetContextLink((previousContext) => {
    const sessionSecret = getSessionSecret()

    return {
      headers: {
        ...previousContext.headers,
        Authorization: `Bearer ${sessionSecret}`,
      },
    }
  })
}
