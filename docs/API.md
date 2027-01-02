# API

Ackee features a GraphQL API that allows you to build custom tools upon Ackee. Everything you see in the UI is made from data delivered by the API.

Here are a few resources to help you get started with GraphQL:

- https://graphql.org/learn/
- https://www.howtographql.com

## Playground

Ackee uses Apollo Sandbox, an interactive, in-browser GraphQL IDE. It allows you to play and experiment with the API of Ackee.

Simply run Ackee with `NODE_ENV` set to `development` and visit the `/api` playground in your browser. You can do so by adding `NODE_ENV=development` to the environment of your `docker-compose.yml` or by using `npm run dev`. Only use this mode on your local machine as Ackee runs slower when in development mode.

Try the [🔮 live playground](https://demo.ackee.electerious.com/api) of the Ackee demo.

## Authentication

Modifying domains or receiving aggregated data is only possible once you're authenticated. Only the creation of new data is possible without a token.

### Creating a session

The following mutation returns the login session credential in `payload.id`. This is what happens in the UI when you submit your username and password.

```graphql
mutation createSession($input: CreateSessionInput!) {
  createSession(input: $input) {
    payload {
      id
    }
  }
}
```

```json
{
  "input": {
    "username": "admin",
    "password": "123456"
  }
}
```

By default, the session expires after one day of inactivity. Each authenticated request renews it. You can modify the TTL (time to live) in [the options](Options.md#ttl). [Create a token](#creating-a-token) if you need a token that doesn't expire.

### Use a session

Protected queries and mutations need to include the `Authorization` HTTP header. Replace `sessionSecret` with `payload.id` from the previous step.

```json
{
  "Authorization": "Bearer sessionSecret"
}
```

To end your login session, pass the session credential as both the bearer credential and the `id` argument to `deleteSession`.

### Creating a token

Tokens remain valid until revoked. Sign in to manage them in Settings or use a login session as the bearer credential for token management via the API.

- `READ_ONLY` is the default and allows protected data and statistics queries.
- `READ_WRITE` also allows creating, updating, and deleting domains and events.
- Both permissions leave token management exclusive to login sessions. Public tracking operations remain available as before.

```graphql
mutation createToken($input: CreateTokenInput!) {
  createToken(input: $input) {
    secret
    payload {
      id
      title
      permission
      lastUsed
    }
  }
}
```

```json
{
  "input": {
    "title": "iOS widget",
    "permission": "READ_ONLY"
  }
}
```

### Use a token

Save the returned `secret`, which starts with `token_`, in your integration and send it as `Authorization: Bearer <secret>`. Ackee returns it only at creation. Use `payload.id` to look up, rename, or revoke the token. Use `token(id: ...)` to look up a token, `tokens` to list tokens, `updateToken` to rename a token, and `deleteToken` to revoke it. The lookup and list responses contain metadata, including `lastUsed` once the token has authenticated.

## Time Zone

It's sometimes necessary to know the time zone of the user to accurately group stats by day, month or year. We therefore recommend to include a `Time-Zone` header when requesting data. The time zone should be formatted as a [tz database time zone string](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones).

The time zone of the server will be used as a fallback.

```json
{
  "Time-Zone": "Europe/Berlin"
}
```

## Queries

Queries are used to receive data. Here are a few examples.

- [Get all domains](#get-all-domains)
- [Get a specific domain](#get-a-specific-domain)
- [Get facts of domains](#get-facts-of-domains)
- [Get statistics of domains](#get-statistics-of-domains)
- [Get events](#get-events)

### Get all domains

```graphql
query getDomains {
  domains {
    id
    title
  }
}
```

### Get a specific domain

```graphql
query getDomain($id: ID!) {
  domain(id: $id) {
    id
    title
  }
}
```

```json
{
  "id": "3b8bc3ed-cdcb-492a-bc6d-8d5b2746da0e"
}
```

### Get facts of domains

```graphql
query getDomainsFacts {
  domains {
    facts {
      activeVisitors
      averageViews {
        count
        change
      }
      averageDuration {
        count
        change
      }
      viewsToday
      viewsMonth
      viewsYear
    }
  }
}
```

### Get statistics of domains

```graphql
query getDomainsStatistics {
  domains {
    statistics {
      durations(interval: DAILY) {
        id
        value
        count
      }
      views(interval: YEARLY, type: UNIQUE) {
        id
        value
        count
      }
      languages(sorting: TOP) {
        id
        value
        count
        created
      }
      browsers(sorting: TOP, type: WITH_VERSION) {
        id
        value
        count
        created
      }
      devices(sorting: TOP, type: WITH_MODEL) {
        id
        value
        count
        created
      }
      pages(sorting: TOP) {
        id
        value
        count
        created
      }
      referrers(sorting: TOP, type: WITH_SOURCE) {
        id
        value
        count
        created
      }
      sizes(sorting: TOP, type: SCREEN_RESOLUTION) {
        id
        value
        count
        created
      }
      systems(sorting: TOP, type: NO_VERSION) {
        id
        value
        count
        created
      }
    }
  }
}
```

### Get events

```graphql
query getEvents {
  events {
    id
    title
    statistics {
      chart(interval: DAILY, type: TOTAL) {
        id
        value
        count
      }
      list(sorting: TOP, type: TOTAL) {
        id
        value
        count
      }
    }
  }
}
```

## Mutations

Mutations are used to add, update or delete data. Here are a few examples.

- [Create a domain](#create-a-domain)
- [Delete a domain](#delete-a-domain)
- [Create a record](#create-a-record)
- [Create an event](#create-an-event)
- [Create an action](#create-an-action)
- [Update an action](#update-an-action)

### Create a domain

```graphql
mutation createDomain($input: CreateDomainInput!) {
  createDomain(input: $input) {
    payload {
      id
      title
    }
  }
}
```

```json
{
  "input": {
    "title": "Domain Title"
  }
}
```

### Delete a domain

```graphql
mutation deleteDomain($id: ID!) {
  deleteDomain(id: $id) {
    success
  }
}
```

```json
{
  "id": "3b8bc3ed-cdcb-492a-bc6d-8d5b2746da0e"
}
```

### Create a record

```graphql
mutation createRecord($domainId: ID!, $input: CreateRecordInput!) {
  createRecord(domainId: $domainId, input: $input) {
    payload {
      id
    }
  }
}
```

```json
{
  "domainId": "3b8bc3ed-cdcb-492a-bc6d-8d5b2746da0e",
  "input": {
    "siteLocation": "https://example.com"
  }
}
```

### Create an event

```graphql
mutation createEvent($input: CreateEventInput!) {
  createEvent(input: $input) {
    payload {
      id
      title
    }
  }
}
```

```json
{
  "input": {
    "title": "Event Title",
    "type": "TOTAL_CHART"
  }
}
```

### Create an action

```graphql
mutation createAction($eventId: ID!, $input: CreateActionInput!) {
  createAction(eventId: $eventId, input: $input) {
    payload {
      id
    }
  }
}
```

```json
{
  "eventId": "c8865d94-9077-420f-86a0-32545bcbf61b",
  "input": {
    "key": "Action Key",
    "value": 1
  }
}
```

### Update an action

```graphql
mutation updateAction($id: ID!, $input: UpdateActionInput!) {
  updateAction(id: $id, input: $input) {
    success
  }
}
```

```json
{
  "id": "34df5a09-498f-45c1-822c-6b1f80de5f8c",
  "input": {
    "key": "Action Key",
    "value": null
  }
}
```
