import { gql } from '@apollo/client'
import { useMutation } from '@apollo/client/react'

import deleteIdModify from '../../utils/delete-id-modify.js'

const MUTATION = gql`
  mutation deleteToken($id: ID!) {
    deleteToken(id: $id) {
      success
    }
  }
`

const update = (id) => (cache, result) => {
  const success = result.data.deleteToken.success
  if (success === false) return

  cache.modify({
    fields: {
      tokens: deleteIdModify(id),
    },
  })
}

export default (id) => {
  const [mutate] = useMutation(MUTATION, { variables: { id } })

  return () =>
    mutate({
      update: update(id),
      optimisticResponse: {
        deleteToken: {
          success: true,
          __typename: 'DeleteTokenPayload',
        },
      },
    })
}
