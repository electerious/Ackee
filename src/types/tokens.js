import { gql } from 'graphql-tag'

export default gql`
  enum TokenPermission {
    READ_ONLY
    READ_WRITE
  }

  type Token {
    """
    Token identifier used to manage the token.
    """
    id: ID!
    """
    Title of the token.
    """
    title: String!
    """
    Access granted to the token.
    """
    permission: TokenPermission!
    """
    Most recent authentication with the token, if it has been used.
    """
    lastUsed: DateTime
    """
    Identifies the date and time when the object was created.
    """
    created: DateTime!
    """
    Identifies the date and time when the object was updated.
    """
    updated: DateTime!
  }

  input CreateTokenInput {
    """
    Title of the token.
    """
    title: String!
    """
    Access granted to the token.
    """
    permission: TokenPermission! = READ_ONLY
  }

  type CreateTokenPayload {
    """
    Indicates that the token creation was successful. Might be 'null' otherwise.
    """
    success: Boolean
    """
    The newly created token.
    """
    payload: Token
    """
    Bearer credential returned only when the token is created.
    """
    secret: String!
  }

  input UpdateTokenInput {
    """
    Title of the token.
    """
    title: String!
  }

  type UpdateTokenPayload {
    """
    Indicates that the token update was successful. Might be 'null' otherwise.
    """
    success: Boolean
    """
    The updated token.
    """
    payload: Token
  }

  type DeleteTokenPayload {
    """
    Indicates that the token deletion was successful. Might be 'null' otherwise.
    """
    success: Boolean
  }

  type Query {
    """
    Data of a specific token.
    """
    token(id: ID!): Token
    """
    Data of all existing tokens.
    """
    tokens: [Token!]
  }

  type Mutation {
    """
    Create a token for accessing protected data from an integration.
    """
    createToken(input: CreateTokenInput!): CreateTokenPayload!
    """
    Update an existing token.
    """
    updateToken(id: ID!, input: UpdateTokenInput!): UpdateTokenPayload!
    """
    Delete an existing token. The token can no longer be used for authentication.
    """
    deleteToken(id: ID!): DeleteTokenPayload!
  }
`
