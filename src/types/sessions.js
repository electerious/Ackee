import { gql } from 'graphql-tag'

export default gql`
  type Session {
    """
    Login session secret. Use this value for authentication.
    """
    id: ID!
    """
    Identifies the date and time when the object was created.
    """
    created: DateTime!
    """
    Identifies the date and time when the object was updated.
    """
    updated: DateTime!
  }

  input CreateSessionInput {
    """
    Username used to protect the Ackee instance.
    """
    username: String!
    """
    Password used to protect the Ackee instance.
    """
    password: String!
  }

  type CreateSessionPayload {
    """
    Indicates that the session creation was successful. Might be 'null' otherwise.
    """
    success: Boolean
    """
    The newly created login session.
    """
    payload: Session
  }

  type DeleteSessionPayload {
    """
    Indicates that the session deletion was successful. Might be 'null' otherwise.
    """
    success: Boolean
  }

  type Mutation {
    """
    Sign in and create a login session.
    """
    createSession(input: CreateSessionInput!): CreateSessionPayload!
    """
    End the authenticated login session. The id must match the bearer token.
    """
    deleteSession(id: ID!): DeleteSessionPayload!
  }
`
