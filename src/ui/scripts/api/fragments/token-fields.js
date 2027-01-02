import { gql } from '@apollo/client'

export default gql`
  fragment tokenFields on Token {
    id
    title
    permission
    lastUsed
  }
`
