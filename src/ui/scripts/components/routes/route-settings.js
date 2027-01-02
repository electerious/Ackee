import PropTypes from 'prop-types'
import { Fragment, createElement as h } from 'react'

import { homepage, version } from '../../../../../package.json'
import useDomains from '../../api/hooks/domains/use-domains.js'
import useEvents from '../../api/hooks/events/use-events.js'
import useDeleteSession from '../../api/hooks/sessions/use-delete-session.js'
import useTokens from '../../api/hooks/tokens/use-tokens.js'
import {
  MODALS_DOMAIN_ADD,
  MODALS_DOMAIN_EDIT,
  MODALS_EVENT_ADD,
  MODALS_EVENT_EDIT,
  MODALS_TOKEN_ADD,
  MODALS_TOKEN_EDIT,
} from '../../constants/modals.js'

import { permissionLabels } from '../../constants/token-permissions.js'

import CardSetting from '../cards/card-setting.js'
import Line from '../line.js'
import LinkItem from '../link-item.js'
import Message from '../message.js'

const LoadingMessage = (props) => {
  return h(Message, { status: 'warning' }, `Loading ${props.label}...`)
}

const RouteSettings = (props) => {
  const deleteSession = useDeleteSession()

  const domains = useDomains()
  const events = useEvents()
  const tokens = useTokens()

  const onSignOut = async () => {
    await deleteSession.mutate({
      variables: {
        id: props.sessionSecret,
      },
    })
    props.reset()
  }

  const createItems = (items, editFn, createFn, createLabel, detail = (item) => item.id) => [
    ...items.flatMap((item) => [
      h(
        LinkItem,
        {
          type: 'button',
          text: detail(item),
          onClick: () => editFn(item),
        },
        item.title,
      ),
      h(Line),
    ]),
    h(LinkItem, { type: 'button', onClick: createFn }, createLabel),
  ]

  const showDomainAddModal = () => props.addModal(MODALS_DOMAIN_ADD)
  const showDomainEditModal = (domain) => props.addModal(MODALS_DOMAIN_EDIT, domain)
  const showEventAddModal = () => props.addModal(MODALS_EVENT_ADD)
  const showEventEditModal = (event) => props.addModal(MODALS_EVENT_EDIT, event)
  const showTokenAddModal = () => props.addModal(MODALS_TOKEN_ADD)
  const showTokenEditModal = (token) => props.addModal(MODALS_TOKEN_EDIT, token)

  const domainsLoading = h(LoadingMessage, { label: 'domains' })
  const eventsLoading = h(LoadingMessage, { label: 'events' })
  const tokensLoading = h(LoadingMessage, { label: 'tokens' })

  const domainsItems = createItems(domains.value, showDomainEditModal, showDomainAddModal, 'New domain')
  const eventsItems = createItems(events.value, showEventEditModal, showEventAddModal, 'New event')
  const tokensItems = createItems(
    tokens.value,
    showTokenEditModal,
    showTokenAddModal,
    'New token',
    (token) => permissionLabels[token.permission],
  )

  return h(
    Fragment,
    {},

    h(
      CardSetting,
      {
        headline: 'Account',
      },
      h(LinkItem, { type: 'p', disabled: true, text: version }, 'Version'),
      h(Line),
      h(LinkItem, { type: 'button', onClick: onSignOut }, 'Sign Out'),
    ),

    h(
      CardSetting,
      {
        headline: 'Domains',
      },
      ...(domains.status.isInitializing === true ? [domainsLoading] : domainsItems),
    ),

    h(
      CardSetting,
      {
        headline: 'Events',
      },
      ...(events.status.isInitializing === true ? [eventsLoading] : eventsItems),
    ),

    h(
      CardSetting,
      {
        headline: 'Tokens',
      },
      ...(tokens.status.isInitializing === true ? [tokensLoading] : tokensItems),
    ),

    h(
      CardSetting,
      {
        headline: 'Donate',
      },
      h(
        LinkItem,
        { type: 'a', href: 'https://github.com/sponsors/electerious', target: '_blank', rel: 'noopener' },
        'Become a GitHub sponsor',
      ),
      h(Line),
      h(
        LinkItem,
        { type: 'a', href: 'https://www.buymeacoffee.com/electerious', target: '_blank', rel: 'noopener' },
        'Buy me a coffee',
      ),
      h(Line),
      h(
        LinkItem,
        { type: 'a', href: 'https://paypal.me/electerious', target: '_blank', rel: 'noopener' },
        'Donate via PayPal',
      ),
    ),

    h(
      CardSetting,
      {
        headline: 'Help',
      },
      h(
        LinkItem,
        { type: 'a', href: 'https://ackee.electerious.com', target: '_blank', rel: 'noopener' },
        'Website and documentation',
      ),
      h(Line),
      h(LinkItem, { type: 'a', href: homepage, target: '_blank', rel: 'noopener' }, 'Ackee on GitHub'),
      h(Line),
      h(
        LinkItem,
        { type: 'a', href: 'https://github.com/electerious/ackee-tracker', target: '_blank', rel: 'noopener' },
        'Add Ackee to your sites',
      ),
    ),
  )
}

RouteSettings.propTypes = {
  reset: PropTypes.func.isRequired,
  sessionSecret: PropTypes.string.isRequired,
  addModal: PropTypes.func.isRequired,
}

export default RouteSettings
