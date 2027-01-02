import { gql } from '@apollo/client'

import tokenFields from '../../fragments/token-fields.js'
import useQuery from '../../utils/use-query.js'

const QUERY = gql`
  query tokens {
    tokens {
      ...tokenFields
    }
  }

  ${tokenFields}
`

export default () => {
  const selector = (data) => data?.tokens
  const enhancer = (tokens = []) => tokens

  return useQuery(QUERY, selector, enhancer)
}
