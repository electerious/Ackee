import { gql } from '@apollo/client'
import { useMutation } from '@apollo/client/react'

import tokenFields from '../../fragments/token-fields.js'

const MUTATION = gql`
  mutation updateToken($id: ID!, $input: UpdateTokenInput!) {
    updateToken(id: $id, input: $input) {
      payload {
        ...tokenFields
      }
    }
  }

  ${tokenFields}
`

export default (id) => {
  const [mutate] = useMutation(MUTATION, { variables: { id } })

  return (input) =>
    mutate({
      variables: { input },
      optimisticResponse: {
        updateToken: {
          payload: {
            id,
            title: input.title,
            __typename: 'Token',
          },
          __typename: 'UpdateTokenPayload',
        },
      },
    })
}
