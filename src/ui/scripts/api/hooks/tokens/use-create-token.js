import { gql } from '@apollo/client'
import { useApolloClient } from '@apollo/client/react'

import tokenFields from '../../fragments/token-fields.js'
import addAndSortModify from '../../utils/add-and-sort-modify.js'

const MUTATION = gql`
  mutation createToken($input: CreateTokenInput!) {
    createToken(input: $input) {
      secret
      payload {
        ...tokenFields
      }
    }
  }

  ${tokenFields}
`

export default () => {
  const client = useApolloClient()

  return async (input) => {
    const { data } = await client.mutate({
      mutation: MUTATION,
      variables: { input },
      fetchPolicy: 'no-cache',
    })

    const { payload, secret } = data.createToken

    client.cache.modify({
      fields: {
        tokens: (...args) => {
          const ref = client.cache.writeFragment({ data: payload, fragment: tokenFields })
          return addAndSortModify(ref, 'title')(...args)
        },
      },
    })

    return secret
  }
}
